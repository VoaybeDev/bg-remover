# backend/main.py
# ============================================================
#   Developed by VoaybeDev
#   GitHub : https://github.com/VoaybeDev
#   All rights reserved © 2025 VoaybeDev
# ============================================================
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from rembg import remove, new_session
from PIL import Image
import io
import os

# Modèle spécialisé pour les silhouettes humaines (bras, mains, cheveux mieux détectés)
session = new_session("u2net_human_seg")

app = FastAPI(title="BG Remover API", version="1.0.0")

# CORS — mettre l'URL de ton frontend Vercel en production
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp"}


@app.get("/")
def root():
    return {"status": "ok", "message": "BG Remover API is running 🚀"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/remove-bg")
async def remove_background(file: UploadFile = File(...)):
    # Validation type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Type de fichier non supporté: {file.content_type}. Utilisez JPEG, PNG ou WebP."
        )

    # Lecture du fichier
    contents = await file.read()

    # Validation taille
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Fichier trop volumineux. Maximum 10 MB."
        )

    try:
        # Suppression du background
        input_image = Image.open(io.BytesIO(contents))
        output_image = remove(input_image, session=session)

        # Conversion en PNG (pour transparence)
        output_buffer = io.BytesIO()
        output_image.save(output_buffer, format="PNG")
        output_buffer.seek(0)

        return Response(
            content=output_buffer.getvalue(),
            media_type="image/png",
            headers={
                "Content-Disposition": "attachment; filename=removed_bg.png"
            }
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur de traitement: {str(e)}")