import { useRef, useEffect } from 'react'

const videos = [
  { id: 1, src: 'https://res.cloudinary.com/dlfwmixyq/video/upload/v1785690026/poshak_v6qvlz.mp4', label: 'Rajputi Poshak' },
  { id: 2, src: 'https://res.cloudinary.com/dlfwmixyq/video/upload/v1785690133/Batic_suit_1_mgyw8o.mp4', label: 'Batik Suit' },
  { id: 3, src: 'https://res.cloudinary.com/dlfwmixyq/video/upload/v1785690057/pashmina_silk_bcp3up.mp4', label: 'Pashmina Silk' },
  { id: 4, src: 'https://res.cloudinary.com/dlfwmixyq/video/upload/v1785690059/lahariya_suit_k5eo1n.mp4', label: 'Lahariya Suit' },
  { id: 5, src: 'https://res.cloudinary.com/dlfwmixyq/video/upload/v1785690035/Multi_Color_banarsi_suit_hpzocl.mp4', label: 'Banarsi Suit' },
  { id: 6, src: 'https://res.cloudinary.com/dlfwmixyq/video/upload/v1785690034/cotton_suit_tle9my.mp4', label: 'Cotton Suit' },
  { id: 7, src: 'https://res.cloudinary.com/dlfwmixyq/video/upload/v1785690017/Batic_suit_uynp7r.mp4', label: 'Batik Collection' },
]

function VideoCard({ video, index }) {
  const videoRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoRef.current?.play()
        } else {
          videoRef.current?.pause()
        }
      },
      { threshold: 0.5 }
    )
    if (videoRef.current) observer.observe(videoRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="video-card" data-aos="fade-up" data-aos-delay={index * 80}>
      <div className="video-card-inner">
        <video
          ref={videoRef}
          src={video.src}
          muted
          loop
          playsInline
          preload="metadata"
          className="video-element"
        />
        <div className="video-overlay">
          <span className="video-label">{video.label}</span>
        </div>
        <div className="video-play-indicator">
          <i className="fas fa-play"></i>
        </div>
      </div>
    </div>
  )
}

function VideoGallery() {
  return (
    <section className="video-gallery-section">
      <div className="container">
        <div className="ethnic-title" data-aos="fade-up">
          <span className="heritage-badge"><i className="fas fa-video"></i> Our Collection</span>
          <h2>Watch Our Latest Designs</h2>
          <div className="title-ornament">
            <span></span>
            <i className="fas fa-diamond"></i>
            <span></span>
          </div>
        </div>
      </div>
      <div className="video-scroll-wrapper">
        <div className="video-scroll-track">
          {[...videos, ...videos].map((video, index) => (
            <VideoCard key={`${video.id}-${index}`} video={video} index={index % 7} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default VideoGallery
