
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import DiamondSection from '../components/DiamondSection'
import HowItWorks from '../components/HowItWorks'
import Footer from '../components/Footer'

function Home() {
    return (
        <div className="min-h-screen bg-white text-gray-900 transition-colors duration-300 dark:bg-[#0b0615] dark:text-white">
            <Navbar />
            <main>
                <Hero />
                <DiamondSection />
                <HowItWorks />
            </main>
            <Footer />
        </div>
    )
}

export default Home
