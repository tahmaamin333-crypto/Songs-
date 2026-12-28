"""توليد كلمات أغنية من برومبت — بينادي Gemini وبيحفظ النتيجة في lyrics/<job>.json"""
import json, os, sys, time, urllib.error, urllib.request

KEY = (os.environ.get("GEMINI_API_KEY") or "").strip()
JOB = (os.environ.get("JOB") or "job").strip()
PROMPT = (os.environ.get("PROMPT") or "").strip()
STYLE = (os.environ.get("STYLE") or "").strip()
DIALECT = (os.environ.get("DIALECT") or "مصري").strip()
MOOD = (os.environ.get("MOOD") or "").strip()

if not KEY:
    save_error("مفيش GEMINI_API_KEY في الـsecrets")
if not PROMPT:
    save_error("مفيش برومبت")

SYSTEM = (
    "أنت كاتب أغاني مصري محترف. بتكتب كلمات أصلية جديدة، مش مقتبسة من أغنية موجودة. "
    "اللغة عامية مصرية طبيعية زي اللي بتتغنى فعلا، مش فصحى مترجمة. "
    "لازم ترجع JSON بس، من غير أي كلام حواليه."
)

ASK = f"""اكتب أغنية كاملة من الفكرة دي: «{PROMPT}»

النوع: {STYLE or 'حر، اختار الأنسب للفكرة'}
اللهجة: {DIALECT}
المزاج: {MOOD or 'زي ما الفكرة تتطلب'}

المطلوب:
- كلمات كاملة بالهيكل ده بالظبط وبالتاجات: [Intro] [Verse 1] [Pre-Chorus] [Chorus] [Verse 2] [Bridge] [Outro]
- كل مقطع 4 لـ8 سطور، والكورس يتكرر بنفس الكلام
- قافية سليمة وإيقاع يتركب على غنا
- عنوان قصير جذاب
- ملاحظة قصيرة (سطرين) عن اللحن والمقام والتوزيع

ارجع JSON بالشكل ده بالظبط:
{{"title":"العنوان","lyrics":"الكلمات كلها بالتاجات","note":"اللحن والمقام والتوزيع"}}"""

def save_error(msg):
    os.makedirs("lyrics", exist_ok=True)
    with open(os.path.join("lyrics", JOB + ".json"), "w", encoding="utf-8") as f:
        json.dump({"job": JOB, "error": str(msg)[:400]}, f, ensure_ascii=False, indent=2)
    print("ERROR:", msg)
    sys.exit(0)

MODELS = ["gemini-2.5-flash", "gemini-flash-latest", "gemini-2.0-flash", "gemini-2.5-pro", "gemini-1.5-flash"]


def call(model):
    url = ("https://generativelanguage.googleapis.com/v1beta/models/"
           + model + ":generateContent?key=" + KEY)
    body = {
        "systemInstruction": {"parts": [{"text": SYSTEM}]},
        "contents": [{"role": "user", "parts": [{"text": ASK}]}],
        "generationConfig": {
            "temperature": 1.0,
            "responseMimeType": "application/json",
            "maxOutputTokens": 4096,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as r:
        data = json.loads(r.read().decode("utf-8"))
    txt = ""
    for cand in data.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            txt += part.get("text", "")
    if not txt.strip():
        raise RuntimeError("رد فاضي من الموديل")
    return txt, model


def parse(txt):
    t = txt.strip()
    if t.startswith("```"):
        t = t.split("```")[1]
        if t.startswith("json"):
            t = t[4:]
    obj = json.loads(t)
    return {
        "title": str(obj.get("title", "")).strip(),
        "lyrics": str(obj.get("lyrics", "")).strip(),
        "note": str(obj.get("note", "")).strip(),
    }


errs = []
for m in MODELS:
    try:
        raw, used = call(m)
        out = parse(raw)
        if not out["lyrics"]:
            raise RuntimeError("كلمات فاضية")
        out.update({"job": JOB, "prompt": PROMPT, "style": STYLE,
                    "dialect": DIALECT, "mood": MOOD, "model": used,
                    "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())})
        os.makedirs("lyrics", exist_ok=True)
        with open(os.path.join("lyrics", JOB + ".json"), "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=2)
        print("ok", used, len(out["lyrics"]))
        sys.exit(0)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "ignore")[:200]
        errs.append(f"{m} -> HTTP {e.code}: {body}")
        print("fail", last)
    except Exception as e:  # noqa: BLE001
        errs.append(f"{m} -> {e}")
        print("fail", last)

save_error(" | ".join(errs) or "فشل غير معروف")
