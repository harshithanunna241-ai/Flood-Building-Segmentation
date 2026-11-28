
import { useRef, useState } from 'react'
import './App.css'

const API_URL = 'http://127.0.0.1:8001'

const dataset = [
  { label: 'Training images', count: '1,445', detail: 'Images with matching masks' },
  { label: 'Validation images', count: '450', detail: 'Images with matching masks' },
  { label: 'Testing images', count: '448', detail: 'Images with matching masks' },
]

function App() {
  const fileInput = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [dragging, setDragging] = useState(false)
  const [message, setMessage] = useState('Select an image to begin analysis.')
  const [activePage, setActivePage] = useState('Dashboard')
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)

  function selectFile(selectedFile) {
    if (!selectedFile) return

    if (!['image/jpeg', 'image/png'].includes(selectedFile.type)) {
      setMessage('Please select a JPG, JPEG or PNG image.')
      return
    }

    if (selectedFile.size > 15 * 1024 * 1024) {
      setMessage('Image size must be less than 15 MB.')
      return
    }

    if (preview) URL.revokeObjectURL(preview)

    setFile(selectedFile)
    setPreview(URL.createObjectURL(selectedFile))
    setUploadResult(null)
    setMessage('Image selected. Ready to upload to backend.')
  }

  function clearImage() {
    if (preview) URL.revokeObjectURL(preview)

    setFile(null)
    setPreview('')
    setUploadResult(null)
    setMessage('Select an image to begin analysis.')

    if (fileInput.current) {
      fileInput.current.value = ''
    }
  }

  async function uploadImage() {
    if (!file) {
      setMessage('Please select an image first.')
      return
    }

    setUploading(true)
    setUploadResult(null)
    setMessage('Uploading image to backend...')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch(`${API_URL}/api/v1/images/upload`, {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.detail || 'Image upload failed.'
        )
      }

      setUploadResult(result)
      setMessage('Image successfully uploaded to the backend.')
    } catch (error) {
      setUploadResult(null)
      setMessage(
        error.message || 'Unable to connect to the backend.'
      )
    } finally {
      setUploading(false)
    }
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    selectFile(event.dataTransfer.files?.[0])
  }

  function openFilePicker() {
    fileInput.current?.click()
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🌊</div>
          <div>
            <h2>FloodWatch</h2>
            <span>Detection platform</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav className="navigation">
          {[
            { name: 'Dashboard', icon: '▦' },
            { name: 'Analyze Image', icon: '⌁' },
            { name: 'Dataset', icon: '▤' },
          ].map((item) => (
            <button
              key={item.name}
              className={`nav-item ${activePage === item.name ? 'active' : ''}`}
              onClick={() => setActivePage(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot" />
          <div>
            <strong>Flood Detection</strong>
            <span>Research prototype</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / {activePage}</div>
            <h1>{activePage}</h1>
          </div>
          <div className="topbar-right">
            <span className="prototype-tag">RESEARCH PROTOTYPE</span>
            <div className="avatar">H</div>
          </div>
        </header>

        {activePage === 'Dashboard' && (
          <>
            <section className="welcome-section">
              <div>
                <p className="eyebrow">FLOOD MONITORING WORKSPACE</p>
                <h2>Understand flood-affected areas.</h2>
                <p className="welcome-text">
                  Upload a satellite or aerial image to prepare it
                  for flood detection and visual analysis.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setActivePage('Analyze Image')}
                >
                  <span>＋</span> Analyze an image
                </button>
              </div>
              <div className="welcome-art" aria-hidden="true">
                <div className="art-circle circle-one" />
                <div className="art-circle circle-two" />
                <div className="art-water">〰</div>
                <div className="art-pin">⌖</div>
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">YOUR DATA</p>
                  <h3>FloodNet dataset overview</h3>
                </div>
                <span className="dataset-badge">FloodNet v1.0</span>
              </div>

              <div className="stats-grid">
                {dataset.map((item, index) => (
                  <div className="stat-card" key={item.label}>
                    <div className={`stat-icon stat-${index}`}>
                      {['▧', '◫', '▣'][index]}
                    </div>
                    <p>{item.label}</p>
                    <h2>{item.count}</h2>
                    <span>{item.detail}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">GET STARTED</p>
                  <h3>Image analysis</h3>
                </div>
              </div>
              <div className="quick-card">
                <div className="quick-icon">⌁</div>
                <div className="quick-copy">
                  <h4>Upload an image for flood analysis</h4>
                  <p>
                    Select an image from your computer and
                    upload it to the backend.
                  </p>
                  </div>
                <button
                  className="secondary-button"
                  onClick={() => setActivePage('Analyze Image')}
                >
                  Open analyzer →
                </button>
              </div>
            </section>
          </>
        )}

        {activePage === 'Analyze Image' && (
          <section className="analyzer-page">
            <div className="page-intro">
              <p className="eyebrow">IMAGE PROCESSING</p>
              <h2>Analyze an image</h2>
              <p>
                Upload a JPG, JPEG, or PNG image to the
                Flood Detection backend.
              </p>
            </div>

            <div
              className={`upload-panel ${dragging ? 'dragging' : ''}`}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              {!preview ? (
                <>
                  <div className="upload-icon">↑</div>
                  <h3>Drop your image here</h3>
                  <p>or choose an image from your device</p>
                  <button
                    className="primary-button"
                    onClick={openFilePicker}
                  >
                    Browse images
                  </button>
                  <span className="file-hint">
                    JPG, JPEG or PNG · Maximum 15 MB
                  </span>
                </>
              ) : (
                <div className="preview-layout">
                  <div className="preview-image-wrap">
                    <img
                      src={preview}
                      alt="Selected image preview"
                    />
                  </div>
                  <div className="file-details">
                    <span className="file-ready">
                      ✓ IMAGE SELECTED
                    </span>
                    <h3>{file.name}</h3>
                    <p>
                      {(file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                    <p className="file-type">{file.type}</p>

                    <button
                      className="primary-button"
                      onClick={uploadImage}
                      disabled={uploading}
                    >
                      {uploading ? 'Uploading...' : 'Upload image'}
                    </button>

                    <button
                      className="secondary-button"
                      onClick={openFilePicker}
                      disabled={uploading}
                    >
                      Choose another
                    </button>

                    <button
                      className="text-button"
                      onClick={clearImage}
                      disabled={uploading}
                    >
                      Remove image
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileInput}
                type="file"
                accept="image/png,image/jpeg"
                hidden
                onChange={(event) =>
                  selectFile(event.target.files?.[0])
                }
              />
            </div>

            <div className="notice-card">
              <div className="notice-icon">i</div>
              <div>
                <strong>
                  {uploadResult
                    ? 'Image uploaded successfully'
                    : uploading
                    ? 'Uploading image'
                    : 'Backend upload integration'}
                </strong>
                <p>{message}</p>
              </div>
            </div>

            <div className="result-panel">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">MODEL OUTPUT</p>
                  <h3>Analysis results</h3>
                </div>
                <span className="pending-badge">
                  {uploadResult ? 'Image uploaded' : 'Awaiting prediction'}
                </span>
              </div>

              {uploadResult ? (
                <div className="empty-result">
                  <div className="result-symbol">✓</div>
                  <h3>Upload completed</h3>
                  <p>
                    Your image was received and stored by
                    the backend.
                  </p>

                  <div className="upload-result-details">
                    <p>
                      <strong>Image ID:</strong>{' '}
                      {uploadResult.image_id}
                    </p>
                    <p>
                      <strong>Filename:</strong>{' '}
                      {uploadResult.saved_filename}
                    </p>
                    <p>
                      <strong>Format:</strong>{' '}
                      {uploadResult.image_format}
                    </p>
                    <p>
                      <strong>Dimensions:</strong>{' '}
                      {uploadResult.width} × {uploadResult.height}
                    </p>
                    <p>
                      <strong>Status:</strong>{' '}
                      {uploadResult.status}
                    </p>
                    <p>
                      <strong>Prediction:</strong>{' '}
                      {uploadResult.prediction_status}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="empty-result">
                  <div className="result-symbol">⌁</div>
                  <h3>No prediction available</h3>
                  <p>
                    {message}
                  </p>
                  <p>
                    Image upload is available. Model prediction
                    will be implemented in the next stages.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {activePage === 'Dataset' && (
          <section className="dataset-page">
            <div className="page-intro">
              <p className="eyebrow">DATA MANAGEMENT</p>
              <h2>FloodNet dataset</h2>
              <p>
                Dataset split information for the FloodNet v1.0 project.
              </p>
            </div>

            <div className="stats-grid">
              {dataset.map((item, index) => (
                <div className="stat-card" key={item.label}>
                  <div className={`stat-icon stat-${index}`}>
                    {['▧', '◫', '▣'][index]}
                  </div>
                  <p>{item.label}</p>
                  <h2>{item.count}</h2>
                  <span>{item.detail}</span>
                </div>
              ))}
            </div>

            <div className="dataset-note">
              <h3>Dataset summary</h3>
              <p>
                The project dataset contains 2,343 original
                images and 2,343 corresponding label images
                across the training, validation, and testing splits.
              </p>
              <p>
                Training: 1,445 pairs · Validation: 450 pairs
                · Testing: 448 pairs
              </p>
            </div>
          </section>
        )}

        <footer className="footer">
          <span>FloodWatch · Flood Detection Project</span>
          <span>Research and educational use only</span>
        </footer>
      </main>
    </div>
  )
}

export default App
