// ============================================================
//   Developed by VoaybeDev
//   GitHub : https://github.com/VoaybeDev
//   All rights reserved © 2025 VoaybeDev
// ============================================================

import { useState, useRef, useCallback } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function App() {
  const [original, setOriginal] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showComparison, setShowComparison] = useState(false)
  const fileInputRef = useRef(null)

  const handleFile = useCallback((file) => {
    if (!file) return
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setError('Format non supporté. Utilisez JPEG, PNG ou WebP.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Fichier trop lourd. Maximum 10 MB.')
      return
    }
    setError(null)
    setResult(null)
    setShowComparison(false)
    const url = URL.createObjectURL(file)
    setOriginal({ url, file, name: file.name })
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }, [handleFile])

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true) }
  const handleDragLeave = () => setDragOver(false)

  const processImage = async () => {
    if (!original) return
    setLoading(true)
    setError(null)
    setProgress(0)

    const interval = setInterval(() => {
      setProgress(p => p < 85 ? p + Math.random() * 12 : p)
    }, 400)

    try {
      const formData = new FormData()
      formData.append('file', original.file)

      const response = await fetch(`${API_URL}/remove-bg`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.detail || 'Erreur serveur')
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      setResult(url)
      setProgress(100)
    } catch (err) {
      setError(err.message || 'Une erreur est survenue.')
    } finally {
      clearInterval(interval)
      setLoading(false)
    }
  }

  const reset = () => {
    setOriginal(null)
    setResult(null)
    setError(null)
    setProgress(0)
    setShowComparison(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const downloadResult = () => {
    if (!result) return
    const a = document.createElement('a')
    a.href = result
    a.download = `bg-removed-${original.name.replace(/\.[^.]+$/, '')}.png`
    a.click()
  }

  return (
    <div className="app">
      <div className="ambient" aria-hidden="true">
        <div className="ambient-orb orb-1" />
        <div className="ambient-orb orb-2" />
        <div className="ambient-orb orb-3" />
      </div>

      <div className="container">
        <header className="header">
          <div className="logo">
            <span className="logo-icon">✦</span>
            <span className="logo-text">BG<span className="logo-accent">Remover</span></span>
          </div>
          <p className="tagline">Supprimez les fonds d'image en quelques secondes — propre, précis, gratuit.</p>
        </header>

        {!original && (
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-icon">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <path d="M24 8v24M14 18l10-10 10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 36h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.4"/>
              </svg>
            </div>
            <h2 className="upload-title">Déposez votre image ici</h2>
            <p className="upload-sub">ou <span className="upload-link">cliquez pour parcourir</span></p>
            <div className="upload-formats">
              <span>JPEG</span><span>PNG</span><span>WebP</span>
              <span className="format-sep">·</span>
              <span>Max 10 MB</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              style={{ display: 'none' }}
              onChange={e => handleFile(e.target.files[0])}
            />
          </div>
        )}

        {error && (
          <div className="error-banner">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
              <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {error}
          </div>
        )}

        {original && (
          <div className="workspace">
            <div className={`preview-grid ${result ? 'has-result' : ''}`}>
              <div className="preview-card">
                <div className="preview-label">Original</div>
                <div className="preview-img-wrap">
                  <img src={original.url} alt="Original" className="preview-img" />
                </div>
              </div>

              {result && (
                <div className="preview-card result-card">
                  <div className="preview-label">
                    Sans fond
                    <span className="preview-badge">✓</span>
                  </div>
                  {/* ✅ BUG CORRIGÉ : le damier s'active seulement quand showComparison = true */}
                  <div className={`preview-img-wrap ${showComparison ? 'checker' : ''}`}>
                    <img src={result} alt="Sans fond" className="preview-img" />
                  </div>
                </div>
              )}
            </div>

            {loading && (
              <div className="progress-wrap">
                <div className="progress-info">
                  <span>Suppression du fond en cours…</span>
                  <span className="progress-pct">{Math.round(progress)}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-bar" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            <div className="actions">
              {!result && !loading && (
                <button className="btn btn-primary" onClick={processImage}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                  </svg>
                  Supprimer le fond
                </button>
              )}

              {result && !loading && (
                <>
                  <button className="btn btn-primary" onClick={downloadResult}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M12 4v12M8 14l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Télécharger le PNG
                  </button>
                  <button
                    className={`btn btn-ghost ${showComparison ? 'active' : ''}`}
                    onClick={() => setShowComparison(v => !v)}
                  >
                    Fond damier
                  </button>
                </>
              )}

              <button className="btn btn-ghost" onClick={reset}>
                Nouvelle image
              </button>
            </div>
          </div>
        )}

        {!original && (
          <div className="features">
            {[
              { icon: '⚡', title: 'Ultra rapide', desc: "Traitement en quelques secondes grâce à l'IA U2Net." },
              { icon: '🎯', title: 'Haute précision', desc: 'Détection fine des contours, cheveux et détails complexes.' },
              { icon: '🔒', title: 'Privé', desc: 'Vos images ne sont pas stockées. Traitement en temps réel.' },
            ].map(f => (
              <div className="feature-card" key={f.title}>
                <span className="feature-icon">{f.icon}</span>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        )}

        <footer className="footer">
          Made with <span className="heart">♥</span> by{' '}
          <a href="https://github.com/VoaybeDev" target="_blank" rel="noopener noreferrer" className="footer-link">
            VoaybeDev
          </a>
          {' '}·{' '}
          <a href="mailto:mbinanafana1@gmail.com" className="footer-link">
            mbinanafana1@gmail.com
          </a>
        </footer>
      </div>
    </div>
  )
}