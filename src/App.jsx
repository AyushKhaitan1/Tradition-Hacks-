import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, UploadCloud, Archive, Settings, CheckCircle2, History, Wand2, Menu, X } from 'lucide-react';

function App() {
  const [view, setView] = useState('restore');
  const [file, setFile] = useState(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | processing | complete
  const [sliderPos, setSliderPos] = useState(50);
  const [archive, setArchive] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const sliderRef = useRef(null);
  const fileInputRef = useRef(null);

  // REAL FILE UPLOAD HANDLING
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile.name);
      // Create a local URL for the uploaded image
      const objectUrl = URL.createObjectURL(selectedFile);
      setUploadedImageUrl(objectUrl);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      setFile(droppedFile.name);
      const objectUrl = URL.createObjectURL(droppedFile);
      setUploadedImageUrl(objectUrl);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // MOCK PROCESSING
  const handleUpload = (e) => {
    e.preventDefault();
    if (!uploadedImageUrl) return;
    setStatus('processing');
    
    // Simulate Neural Pipeline
    setTimeout(() => {
      setStatus('complete');
      setSliderPos(50);
    }, 4000);
  };

  const handleSliderMove = (e) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPos(percent);
  };

  const resetProcess = () => {
    setFile(null);
    setUploadedImageUrl(null);
    setStatus('idle');
  };

  // FULL STACK ARCHIVE
  const fetchArchive = async () => {
    try {
      const res = await fetch('/api/restorations');
      const data = await res.json();
      setArchive(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (view === 'archive') fetchArchive();
  }, [view]);

  const publishToArchive = async () => {
    try {
      await fetch('/api/restorations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: file ? file.split('.')[0] + ' (Restored)' : 'Restored Memory',
          location: 'Kolkata Archives',
          status: 'Restored & Colorized'
        })
      });
      alert('Memory successfully saved to the Heritage Archive!');
      setView('archive');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="aura-app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="logo-glow" style={{ padding: '2px', borderRadius: '50%' }}>
              <img src="/logo.png" alt="Aura Logo" style={{ width: '36px', height: '36px', borderRadius: '50%' }} />
            </div>
            <div className="brand-text">
              <h2>Aura</h2>
              <span>Heritage Restoration AI</span>
            </div>
          </div>
          <button className="mobile-menu-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <nav className={`nav-menu ${isMobileMenuOpen ? 'open' : ''}`}>
          <button className={view === 'restore' ? 'active' : ''} onClick={() => { setView('restore'); setIsMobileMenuOpen(false); }}>
            <Wand2 size={18}/> Studio Workbox
          </button>
          <button className={view === 'archive' ? 'active' : ''} onClick={() => { setView('archive'); setIsMobileMenuOpen(false); }}>
            <Archive size={18}/> Global Archive
          </button>
        </nav>

        <div className={`sidebar-footer ${isMobileMenuOpen ? 'open' : ''}`}>
          <button className="settings-btn"><Settings size={18}/> Engine Settings</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="gradient-orb"></div>
        
        {view === 'restore' && (
          <div className="restore-view">
            <header className="header">
              <h1>Neural Heritage Engine</h1>
              <p>Upload degraded historical memories. Our AI denoises, colorizes, and upscales them to 4K.</p>
            </header>

            {status === 'idle' && (
              <motion.div 
                className="upload-zone"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={triggerFileInput}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  accept="image/jpeg, image/png, image/tiff" 
                  onChange={handleFileChange}
                />
                
                {uploadedImageUrl ? (
                   <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                     <img src={uploadedImageUrl} alt="Preview" style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '12px', marginBottom: '1rem', border: '2px solid #00e5ff' }} />
                     <span className="file-badge"><CheckCircle2 size={14}/> {file} selected</span>
                   </div>
                ) : (
                  <>
                    <UploadCloud size={48} color="#00e5ff" className="mb-4" />
                    <h3>Click or drop a vintage photograph here</h3>
                    <p>Supports .JPG, .PNG, .TIFF (Max 50MB)</p>
                  </>
                )}
                
                <button 
                  className="btn-primary mt-6" 
                  disabled={!uploadedImageUrl} 
                  onClick={(e) => { e.stopPropagation(); handleUpload(e); }}
                >
                  Initiate AI Pipeline
                </button>
              </motion.div>
            )}

            {status === 'processing' && (
              <div className="pipeline-view">
                <div className="scanning-box">
                  <div className="scan-line"></div>
                  <img src={uploadedImageUrl} alt="Scanning" className="vintage-filter" />
                </div>
                <div className="processing-steps">
                  <motion.div className="step active" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0}}>
                    <span className="dot pulse"></span> Analyzing pixel degradation vectors...
                  </motion.div>
                  <motion.div className="step active" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.5}}>
                    <span className="dot pulse"></span> Generative colorization pipeline active...
                  </motion.div>
                  <motion.div className="step active" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:3}}>
                    <span className="dot pulse"></span> 4K Upscaling facial geometry...
                  </motion.div>
                </div>
              </div>
            )}

            {status === 'complete' && (
              <motion.div className="result-view" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="result-header">
                  <div className="left">
                    <h3>Restoration Complete</h3>
                    <span className="badge-success">4K Resolution</span>
                  </div>
                  <div className="actions">
                    <button className="btn-secondary" onClick={resetProcess}>New Scan</button>
                    <button className="btn-primary" onClick={publishToArchive}>Publish to Archive</button>
                  </div>
                </div>

                <div className="comparison-slider" ref={sliderRef} onMouseMove={handleSliderMove}>
                  {/* Restored Image (Base) - We apply a CSS enhancement filter to simulate restoration */}
                  <img 
                    src={uploadedImageUrl} 
                    alt="Restored" 
                    className="base-image" 
                    style={{ filter: 'brightness(1.1) contrast(1.2) saturate(1.3)' }} 
                  />
                  
                  {/* Original Image (Overlay) - We display it exactly as they uploaded it (or force it to look vintage if they upload a modern photo for testing) */}
                  <div className="overlay-image" style={{ width: `${sliderPos}%` }}>
                    <img 
                      src={uploadedImageUrl} 
                      alt="Original" 
                      className="vintage-filter" 
                    />
                  </div>
                  
                  {/* Slider Handle */}
                  <div className="slider-handle" style={{ left: `${sliderPos}%` }}>
                    <div className="handle-line"></div>
                    <div className="handle-button">↔</div>
                  </div>

                  <div className="labels">
                    <span className="label-left">Original Upload</span>
                    <span className="label-right">Aura AI Restored</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {view === 'archive' && (
          <div className="archive-view">
            <header className="header">
              <h1>Heritage Archive</h1>
              <p>A global registry of computationally restored historical artifacts.</p>
            </header>

            <div className="archive-grid">
              {archive.map((item) => (
                <div key={item.id} className="archive-card">
                  <div className="card-image-placeholder">
                    {/* Just using a generic placeholder for the archive cards so they look pretty */}
                    <img src="https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=400&q=80" alt="Thumb" style={{ filter: 'brightness(1.1) contrast(1.2) saturate(1.3)' }} />
                  </div>
                  <div className="card-info">
                    <h3>{item.title}</h3>
                    <p><History size={14}/> {item.location}</p>
                    <span className="status-tag">{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
