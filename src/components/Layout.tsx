import Header from './Header'
import Footer from './Footer'
import Chatbot from './Chatbot'
import EnquiryBar from './EnquiryBar'

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-grow">
        {children}
      </main>
      <Footer />
      <EnquiryBar />
      <Chatbot />
    </div>
  )
}
