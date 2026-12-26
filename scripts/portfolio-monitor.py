import json
import sqlite3
import subprocess
import urllib.request
import urllib.error
from datetime import datetime, timezone
from pathlib import Path

def load_env(path):
    env = {}
    p = Path(path)
    if not p.exists():
        return env
    for line in p.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        env[k.strip()] = v.strip().strip('"').strip("'")
    return env

def http_status(url, timeout=12):
    req = urllib.request.Request(url, headers={"User-Agent": "portfolio-monitor/1.0"}, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read(4096).decode("utf-8", errors="ignore")
            return r.status, r.geturl(), len(body)
    except urllib.error.HTTPError as e:
        return e.code, url, 0
    except Exception as e:
        return -1, str(e)[:120], 0

def http_json(url, headers):
    req = urllib.request.Request(url, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status, json.loads(r.read().decode("utf-8", errors="ignore"))
    except urllib.error.HTTPError as e:
        return e.code, {"error": e.read().decode("utf-8", errors="ignore")[:250]}
    except Exception as e:
        return -1, {"error": str(e)}

def dns_txt(name):
    try:
        out = subprocess.check_output(
            ["powershell", "-NoProfile", "-Command", f"(Resolve-DnsName -Name '{name}' -Type TXT -ErrorAction SilentlyContinue).Strings -join ' | '"],
            text=True, timeout=10
        ).strip()
        return out
    except Exception as e:
        return f"err:{e}"

report = {
    "generated_at_utc": datetime.now(timezone.utc).isoformat(),
    "live_urls": {},
    "dns": {},
    "resend_account_1": {},
    "resend_account_2_hri": {},
    "brands": {},
}

# 1. Live HTTPS probes
urls = {
    "aidp_home": "https://www.aidynamic.pro/",
    "aidp_connect": "https://www.aidynamic.pro/connect",
    "aidp_call_me": "https://www.aidynamic.pro/call-me",
    "mbmb_home": "https://medicalbillingmb.com/",
    "hri_home": "https://hotelrateintel.com/",
    "hri_scorecard": "https://hotelrateintel.com/scorecard",
    "hri_health": "https://hotelrateintel.com/api/health",
    "cedexx_home": "https://www.cedexx.net/",
}
for k, u in urls.items():
    st, final_u, n = http_status(u)
    report["live_urls"][k] = {"status": st, "final_url": final_u, "sample_bytes": n}

# 2. DNS health checks
for dom in ["aidynamic.pro", "medicalbillingmb.com", "hotelrateintel.com", "cedexx.net"]:
    report["dns"][dom] = {
        "dmarc": dns_txt(f"_dmarc.{dom}"),
        "send_spf": dns_txt(f"send.{dom}"),
    }

# 3. Resend Account 1 (AIDP + MBMB + CEDEXX)
aidp_env = load_env(r"C:\Users\jasme\ai-dynamics-v2-gitrepo\.env.local")
r1 = aidp_env.get("RESEND_API_KEY")
if r1:
    st, d = http_json("https://api.resend.com/emails?limit=100", {"Authorization": f"Bearer {r1}", "User-Agent": "portfolio-monitor/1.0"})
    items = d.get("data", []) if isinstance(d, dict) else []
    by_dom = {}
    recent_bounces = []
    for em in items:
        frm = str(em.get("from", "")).lower()
        dom = frm.split("@")[-1].strip(" >") if "@" in frm else "unknown"
        ev = str(em.get("last_event", "other")).lower()
        ca = str(em.get("created_at", ""))
        rec = by_dom.setdefault(dom, {"total": 0, "delivered": 0, "bounced": 0, "complained": 0, "canceled": 0, "other": 0, "latest": ""})
        rec["total"] += 1
        rec[ev if ev in rec else "other"] += 1
        if ca > rec["latest"]:
            rec["latest"] = ca
        if ev in ("bounced", "complained"):
            recent_bounces.append({"created_at": ca, "from": dom, "to": em.get("to"), "event": ev})
    for dom, rec in by_dom.items():
        rec["bounce_pct"] = round((rec["bounced"] / rec["total"]) * 100, 2) if rec["total"] else 0.0
    report["resend_account_1"] = {"http": st, "total": len(items), "by_domain": by_dom, "bounces_and_complaints": recent_bounces}

# 4. Resend Account 2 (HRI)
hri_env = load_env(r"C:\Users\jasme\hotel-rate-intelligence\.env.local")
r2 = hri_env.get("RESEND_API_KEY")
if r2:
    st, d = http_json("https://api.resend.com/emails?limit=100", {"Authorization": f"Bearer {r2}", "User-Agent": "portfolio-monitor/1.0"})
    items = d.get("data", []) if isinstance(d, dict) else []
    evs = {}
    non_deliv = []
    latest = ""
    for em in items:
        ev = str(em.get("last_event", "other")).lower()
        ca = str(em.get("created_at", ""))
        evs[ev] = evs.get(ev, 0) + 1
        if ca > latest:
            latest = ca
        if ev != "delivered":
            non_deliv.append({"id": em.get("id"), "created_at": ca, "to": em.get("to"), "event": ev})
    report["resend_account_2_hri"] = {
        "http": st,
        "total": len(items),
        "latest": latest,
        "events": evs,
        "bounce_pct": round((evs.get("bounced", 0) / len(items)) * 100, 2) if items else 0.0,
        "non_delivered": non_deliv,
    }

# 5. AIDP Supabase latest leads count
supa_url = aidp_env.get("VITE_SUPABASE_URL")
supa_key = aidp_env.get("VITE_SUPABASE_ANON_KEY")
aidp_leads_info = {}
if supa_url and supa_key:
    st, rows = http_json(
        f"{supa_url.rstrip('/')}/rest/v1/aidynamic_leads?select=id,created_at,email,status&order=created_at.desc&limit=5",
        {"apikey": supa_key, "Authorization": f"Bearer {supa_key}"},
    )
    aidp_leads_info = {"http": st, "latest_5": rows if isinstance(rows, list) else str(rows)[:150]}
report["brands"]["ai_dynamics"] = {
    "supabase_leads": aidp_leads_info,
    "hold_lock": Path(r"C:\Users\jasme\ai-dynamics-v2-gitrepo\data\OUTREACH_HOLD.lock").exists(),
}

# 6. HRI hold lock & local suppression readback
hold_p = Path(r"C:\Users\jasme\hotel-rate-intelligence\data\OUTREACH_HOLD.lock")
hri_db = Path(r"C:\Users\jasme\hotel-rate-intelligence\data\hri.db")
hri_supp = {"balfour_suppressed": False, "islander_suppressed": False, "total_suppressed": 0}
if hri_db.exists():
    conn = sqlite3.connect(str(hri_db))
    cur = conn.cursor()
    hri_supp["total_suppressed"] = cur.execute("SELECT COUNT(*) FROM email_suppressions").fetchone()[0]
    for label, addr in [("balfour_suppressed", "info@balfourhotel.com"), ("islander_suppressed", "bayside@islanderfloridakeys.com")]:
        hri_supp[label] = cur.execute("SELECT COUNT(*) FROM email_suppressions WHERE LOWER(email)=?", (addr,)).fetchone()[0] > 0
    conn.close()
report["brands"]["hotelrateintel"] = {"hold_lock_active": hold_p.exists(), "local_suppression": hri_supp}

# 7. MBMB local lead files
mbmb_dir = Path(r"C:\Users\jasme\MBMB-website\MARKETING\leads")
mbmb_sent = json.loads((mbmb_dir / "mbmb-resend-sent-log.json").read_text(encoding="utf-8")) if (mbmb_dir / "mbmb-resend-sent-log.json").exists() else {}
mbmb_ready = json.loads((mbmb_dir / "mbmb-outreach-ready.json").read_text(encoding="utf-8")) if (mbmb_dir / "mbmb-outreach-ready.json").exists() else {}
ready_list = mbmb_ready if isinstance(mbmb_ready, list) else mbmb_ready.get("outreach", mbmb_ready.get("batch", mbmb_ready.get("leads", [])))
mbmb_sent_keys = set(k.lower().strip() for k in mbmb_sent.keys())
mbmb_uncontacted = sum(1 for x in (ready_list or []) if isinstance(x, dict) and str(x.get("email", "")).lower().strip() not in mbmb_sent_keys)
report["brands"]["mbmb"] = {
    "sent_log_count": len(mbmb_sent),
    "outreach_ready_total": len(ready_list) if isinstance(ready_list, list) else 0,
    "uncontacted_ready_count": mbmb_uncontacted,
}

# 8. CEDEXX local check
cdx_root = Path(r"C:\Users\jasme\Cedexx-Website")
cdx_leads = list(cdx_root.glob("**/leads*"))
report["brands"]["cedexx"] = {
    "has_lead_files": [str(p.relative_to(cdx_root)) for p in cdx_leads if "node_modules" not in str(p)][:10],
}

# Write report JSON & print
out_path = Path(r"C:\Users\jasme\ai-dynamics-v2-gitrepo\data\leads\portfolio-monitor-report.json")
out_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps(report, indent=2))
