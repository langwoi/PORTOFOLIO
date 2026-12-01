import { useEffect, useState } from 'react'

import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import Hero from './hero'
//import './frame.css'
//import './nav.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import Navbar from './navbar';
import Projects from './projects'
import  HeroSection  from "./hero/heroSection";
import './porto.css'
import HeroBawah from './hero/heroBawah'
import Contact from './Contact'
import Footer from './hero/footerLaut'
import AOS from 'aos';
import 'aos/dist/aos.css';
<<<<<<< HEAD
import './depan.css';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css'
=======
import { Terminal } from 'lucide-react';
>>>>>>> 5a1d9245708caf81a69dd3fb41f6744cf93be0ea

const OPENING_DURATION = 3000;

// --- KOMPONEN: ABOUT ---
function About() {
  return (
    <section className="block" id="about">
      <div className="container">
        <h2 data-aos="fade-up" data-aos-duration="800">Tentang saya</h2>
        <p 
          className="col-lg-7 mx-auto text-center px-0"
          data-aos="fade-up"
          data-aos-duration="900"
          data-aos-delay="150"
        >
         "Saya adalah mahasiswa D4 Teknik Komputer PENS yang memiliki 
         ketertarikan mendalam pada pengembangan perangkat lunak, sistem tertanam
          (embedded systems), dan teknologi IoT. Saya berfokus membangun solusi digital yang fungsional, 
         mulai dari aplikasi web modern hingga sistem kendali cerdas untuk kebutuhan industri dan rekayasa."
          "Menggabungkan logika teknik komputer dengan kreativitas visual dan pengembangan full-stack. Saya aktif merancang aplikasi web interaktif, sistem embedded, serta antarmuka kendali berbasis data 
         untuk menghadirkan solusi teknologi yang inovatif dan berdampak nyata."
        </p>
      </div>
    </section>
  );
}

export default function App() {
  const [showOpening, setShowOpening] = useState(true)
  const [openingPhase, setOpeningPhase] = useState('loading')
  const [openingProgress, setOpeningProgress] = useState(0)
  const [openingText, setOpeningText] = useState('READY?')
  const [textLeaving, setTextLeaving] = useState(false)

  useEffect(() => {
    AOS.init({
      duration: 800,
      once:true,
      offset:100
    })

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    })

    let rafId 
    function raf(time){
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    document.body.classList.add('loading')
    const progressStartedAt = Date.now()
    const progressTimer = window.setInterval(() => {
      const progress = Math.min(
        Math.round(((Date.now() - progressStartedAt) / OPENING_DURATION) * 100),
        100
      )
      setOpeningProgress(progress)
      if (progress === 100) window.clearInterval(progressTimer)
    }, 20)

    const readyTimer = window.setTimeout(() => {
      document.body.classList.add('ready')
      setOpeningPhase('ready')
    }, 250)

    const hideReadyTimer = window.setTimeout(() => {
      document.body.classList.remove('ready')
    }, 800)

    const ReadyToTimer = window.setTimeout(() => {
      document.body.classList.add('To-go-In')
      setOpeningPhase('To-go-In')
      setOpeningText('To Go In')
    }, 900)

    const hideToTimer = window.setTimeout(() => {
      document.body.classList.remove('To-go-In')
    }, 1900)

    const ReadyPorto = window.setTimeout(() => {
      document.body.classList.add('my-porto')
      setOpeningPhase('my-porto')
      setOpeningText('My Portofolio')
    }, 1800)
    const hideporto = window.setTimeout(() => {
      document.body.classList.remove('my-porto')
    },2600)

    const doneTimer = window.setTimeout(() => {
      document.body.classList.remove('loading')
      setOpeningPhase('done')
    }, OPENING_DURATION)

    const removeTimer = window.setTimeout(() => {
      setShowOpening(false)
      document.body.classList.remove('ready', 'To-go-In', 'my-porto')
    }, 4400)

    return () => {
      window.clearInterval(progressTimer)
      window.clearTimeout(readyTimer)
      window.clearTimeout(hideReadyTimer)
      window.clearTimeout(ReadyToTimer)
      window.clearTimeout(hideToTimer)
      window.clearTimeout(ReadyPorto)
      window.clearTimeout(hideporto)
      window.clearTimeout(doneTimer)
      window.clearTimeout(removeTimer)
      document.body.classList.remove('loading', 'ready', 'To-go-In','my-porto')
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return (
    <div className="app">
      {showOpening && (
        <div className={`loader ${openingPhase === 'done' ? 'done' : ''}`}>
          <section className="opening-hero">
            <div className="meta">
            </div>
            <div className="opening-hero__content">
              <h1>
                <span className="row" key={openingText}>
                  <span className={textLeaving ? 'leave' : 'enter'}>
                  {openingText}
                  </span>
                  </span>
              </h1>
              <div
                className="opening-progress"
                role="progressbar"
                aria-label="Memuat portfolio"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={openingProgress}
              >
                <span>{openingProgress}%</span>
                <div className="opening-progress__track">
                  <div
                    className="opening-progress__fill"
                    style={{ width: `${openingProgress}%` }}
                  />
                </div>
              </div>
              <div className="opening-scroll">Scroll to explore</div>
            </div>
          </section>
        </div>
      )}
      <Navbar />
      <HeroSection />
      <Hero/>
      <About />
      <HeroBawah/>
      <Projects />
      <Contact />
      <Footer/>
    </div>
  );
}
