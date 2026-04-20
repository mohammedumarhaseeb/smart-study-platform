import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, BrainCircuit, Target, TrendingUp, ShieldCheck, ChevronRight, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

const LandingPage = () => {
    const [typedText, setTypedText] = useState('');
    const fullText = "Machine Learning.";
    const [isTypingComplete, setIsTypingComplete] = useState(false);

    useEffect(() => {
        let i = 0;
        const typingInterval = setInterval(() => {
            if (i < fullText.length) {
                setTypedText(fullText.substring(0, i + 1));
                i++;
            } else {
                clearInterval(typingInterval);
                setIsTypingComplete(true);
            }
        }, 120);

        return () => clearInterval(typingInterval);
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-500 font-sans selection:bg-indigo-500/30 overflow-x-hidden">
            <style dangerouslySetInnerHTML={{
                __html: `
                html { scroll-behavior: smooth; }
                @keyframes blink { 0%, 100% { border-color: transparent } 50% { border-color: #a855f7; } }
                .cursor-blink { border-right: 4px solid #a855f7; animation: blink 1s step-end infinite; padding-right: 4px; }
            `}} />

            {/* Header / Nav */}
            <nav className="fixed w-full z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-800 transition-colors duration-500">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center space-x-2">
                            <div className="p-2 bg-indigo-600 dark:bg-indigo-500 rounded-lg">
                                <BookOpen className="h-6 w-6 text-white" />
                            </div>
                            <span className="font-extrabold text-2xl tracking-tight text-indigo-900 dark:text-white">Smart.Study</span>
                        </div>
                        <div className="hidden md:flex space-x-8 items-center">
                            <a href="#features" className="text-sm font-semibold text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400 transition-colors">Features</a>
                            <a href="#how-it-works" className="text-sm font-semibold text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400 transition-colors">How it Works</a>
                            <a href="#contact" className="text-sm font-semibold text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400 transition-colors">Contact</a>
                        </div>
                        <div className="flex items-center space-x-4">
                            <ThemeToggle />
                            <Link to="/login" className="hidden sm:block text-sm font-bold text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Log in</Link>
                            <Link to="/register" className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-600/20 dark:shadow-indigo-500/20 transition-all hover:-translate-y-0.5">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden flex items-center min-h-[90vh]">
                {/* Background decorative elements */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-indigo-50 dark:from-indigo-900/20 to-transparent dark:to-transparent -z-10 rounded-b-[100%] mx-auto max-w-7xl blur-3xl opacity-50 dark:opacity-20 pointer-events-none"></div>
                <div className="absolute top-40 -left-20 w-72 h-72 bg-purple-300 dark:bg-purple-900/30 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-30 animate-blob pointer-events-none"></div>
                <div className="absolute top-40 -right-20 w-72 h-72 bg-blue-300 dark:bg-blue-900/30 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
                    <div className="inline-flex items-center px-4 py-2 rounded-full border border-indigo-100 dark:border-indigo-800/50 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 text-sm font-bold mb-8 shadow-sm">
                        <span className="flex h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400 mr-2 animate-pulse"></span>
                        AI-Powered Academic Intelligence
                    </div>
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 text-slate-900 dark:text-white leading-tight min-h-[140px] md:min-h-[180px]">
                        Master your studies with <br className="hidden md:block" />
                        <span className={`text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 ${!isTypingComplete ? 'cursor-blink' : ''}`}>
                            {typedText}
                        </span>
                    </h1>
                    <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed">
                        Track consistency, analyze focus trends, and receive personalized ML-generated schedules to maximize your placement readiness.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/register" className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold shadow-xl shadow-indigo-600/30 dark:shadow-indigo-600/20 transition-all hover:-translate-y-1 flex items-center justify-center group">
                            Start for free
                            <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <a href="#how-it-works" className="px-8 py-4 rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-lg font-bold shadow-sm border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-all flex items-center justify-center hover:-translate-y-1">
                            See how it works
                        </a>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-24 bg-white dark:bg-slate-900 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base text-indigo-600 dark:text-indigo-400 font-bold tracking-wide uppercase">Core Platform</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                            Everything you need to excel
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {/* Feature 1 */}
                        <div className="bg-gray-50 dark:bg-slate-800/50 p-8 rounded-3xl border border-gray-100 dark:border-slate-800 hover:shadow-2xl hover:border-indigo-200 dark:hover:border-indigo-700 transition-all duration-300 transform hover:-translate-y-4 hover:scale-105 group cursor-pointer">
                            <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/40 rounded-2xl flex items-center justify-center mb-6 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                                <BrainCircuit className="h-7 w-7" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">AI Prediction Engine</h3>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                                Our Scikit-Learn integration analyzes your past study behavior to accurately predict future marks and identify at-risk subjects before exams start.
                            </p>
                        </div>

                        {/* Feature 2 */}
                        <div className="bg-gray-50 dark:bg-slate-800/50 p-8 rounded-3xl border border-gray-100 dark:border-slate-800 hover:shadow-2xl hover:border-purple-200 dark:hover:border-purple-700 transition-all duration-300 transform hover:-translate-y-4 hover:scale-105 group cursor-pointer">
                            <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/40 rounded-2xl flex items-center justify-center mb-6 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
                                <Target className="h-7 w-7" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Placement Readiness</h3>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                                We track exactly how much time you spend on Core, Skills, and Interview prep to calculate a real-time placement readiness score.
                            </p>
                        </div>

                        {/* Feature 3 */}
                        <div className="bg-gray-50 dark:bg-slate-800/50 p-8 rounded-3xl border border-gray-100 dark:border-slate-800 hover:shadow-2xl hover:border-emerald-200 dark:hover:border-emerald-700 transition-all duration-300 transform hover:-translate-y-4 hover:scale-105 group cursor-pointer">
                            <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/40 rounded-2xl flex items-center justify-center mb-6 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                                <TrendingUp className="h-7 w-7" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">4-Year Growth Tracking</h3>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">
                                Maintain a long-term academic history. Generates correlation graphs between your deep focus hours and actual semester performance.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="py-24 bg-gray-50 dark:bg-slate-800/20 border-t border-gray-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base text-purple-600 dark:text-purple-400 font-bold tracking-wide uppercase">Simple Process</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                            How it works
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                        <div className="text-center">
                            <div className="mx-auto h-16 w-16 bg-purple-100 dark:bg-purple-900/40 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-purple-500/20">
                                <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">1</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Register</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Create your student or faculty account securely.</p>
                        </div>
                        <div className="text-center">
                            <div className="mx-auto h-16 w-16 bg-indigo-100 dark:bg-indigo-900/40 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-indigo-500/20">
                                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">2</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Track Hours</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Log your daily study sessions with our focus timer.</p>
                        </div>
                        <div className="text-center">
                            <div className="mx-auto h-16 w-16 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
                                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">3</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Analyze</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">AI reviews your data to find gaps and predict marks.</p>
                        </div>
                        <div className="text-center">
                            <div className="mx-auto h-16 w-16 bg-emerald-100 dark:bg-emerald-900/40 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
                                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">4</span>
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Excel</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Improve consistency and achieve high placement readiness.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Faculty Section */}
            <section className="py-24 bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
                        <div className="mb-12 lg:mb-0">
                            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-6">Empowering Faculty with Data-Driven Supervision</h2>
                            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                                The platform bridges the gap between self-learning and faculty supervision. Professors can instantly identify students whose ML behavioral segments indicate they are "At-Risk" and intervene before finals.
                            </p>
                            <ul className="space-y-4">
                                <li className="flex items-center text-gray-700 dark:text-gray-300">
                                    <ShieldCheck className="h-6 w-6 text-indigo-500 mr-3" />
                                    <span className="font-medium">Class-wide consistency monitoring</span>
                                </li>
                                <li className="flex items-center text-gray-700 dark:text-gray-300">
                                    <ShieldCheck className="h-6 w-6 text-indigo-500 mr-3" />
                                    <span className="font-medium">Direct intervention workflows for flagged students</span>
                                </li>
                                <li className="flex items-center text-gray-700 dark:text-gray-300">
                                    <ShieldCheck className="h-6 w-6 text-indigo-500 mr-3" />
                                    <span className="font-medium">Time vs. Marks correlation reports</span>
                                </li>
                            </ul>
                        </div>
                        <div className="relative">
                            {/* Realistic Mock Dashboard Image Replacement */}
                            <div className="w-full h-96 bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/40 dark:to-purple-900/40 rounded-3xl border border-indigo-200/50 dark:border-indigo-800/50 shadow-2xl flex items-center justify-center p-6 overflow-hidden transform hover:-translate-y-2 transition-transform duration-500">
                                <div className="w-full h-full bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-100 dark:border-slate-800 p-5 flex flex-col">

                                    <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-3 mb-4">
                                        <div className="text-sm font-extrabold text-gray-800 dark:text-white">Class Performance Overview</div>
                                        <div className="text-xs font-semibold px-2 py-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded">Semester 5</div>
                                    </div>

                                    <div className="flex-grow flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">

                                        <div className="w-full md:w-3/5 flex flex-col justify-center space-y-4">
                                            {/* Progress Bar 1 */}
                                            <div>
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="font-bold text-gray-700 dark:text-gray-300">Student A (CS)</span>
                                                    <span className="font-bold text-emerald-500">92% Focus</span>
                                                </div>
                                                <div className="w-full bg-gray-100 dark:bg-slate-800 rounded-full h-2">
                                                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                                                </div>
                                            </div>
                                            {/* Progress Bar 2 */}
                                            <div>
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="font-bold text-gray-700 dark:text-gray-300">Student B (ECE)</span>
                                                    <span className="font-bold text-amber-500">75% Focus</span>
                                                </div>
                                                <div className="w-full bg-gray-100 dark:bg-slate-800 rounded-full h-2">
                                                    <div className="bg-amber-500 h-2 rounded-full" style={{ width: '75%' }}></div>
                                                </div>
                                            </div>
                                            {/* Progress Bar 3 */}
                                            <div>
                                                <div className="flex justify-between text-xs mb-1">
                                                    <span className="font-bold text-gray-700 dark:text-gray-300">Student C (ME)</span>
                                                    <span className="font-bold text-rose-500">45% Focus</span>
                                                </div>
                                                <div className="w-full bg-gray-100 dark:bg-slate-800 rounded-full h-2">
                                                    <div className="bg-rose-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="w-full md:w-2/5 flex flex-col space-y-3 justify-center">
                                            {/* Alert Box 1 */}
                                            <div className="bg-rose-50 dark:bg-rose-900/10 rounded-lg p-3 border border-rose-100 dark:border-rose-900/30">
                                                <div className="flex items-center text-rose-600 dark:text-rose-400 mb-1">
                                                    <div className="h-2 w-2 rounded-full bg-rose-500 mr-2 animate-pulse"></div>
                                                    <span className="text-xs font-bold">At-Risk Alert</span>
                                                </div>
                                                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-tight">Student C shows 40% drop in consistency. Review recommended.</p>
                                            </div>
                                            {/* Alert Box 2 */}
                                            <div className="bg-emerald-50 dark:bg-emerald-900/10 rounded-lg p-3 border border-emerald-100 dark:border-emerald-900/30">
                                                <div className="flex items-center text-emerald-600 dark:text-emerald-400 mb-1">
                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                    <span className="text-xs font-bold">On Track</span>
                                                </div>
                                                <p className="text-[10px] text-gray-600 dark:text-gray-400 leading-tight">Class average readiness increased by 15% this week.</p>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-24 bg-gray-50 dark:bg-slate-800/20 border-t border-gray-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base text-blue-600 dark:text-blue-400 font-bold tracking-wide uppercase">Get in Touch</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                            Contact Us
                        </p>
                    </div>
                    <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-slate-800 flex flex-col md:flex-row">
                        <div className="md:w-1/2 p-10 bg-indigo-600 text-white flex flex-col justify-center">
                            <h3 className="text-2xl font-bold mb-6">Support & Inquiries</h3>
                            <p className="text-indigo-100 mb-8 text-sm leading-relaxed">Need help setting up your faculty dashboard or student account? Reach out to our technical team.</p>

                            <div className="space-y-6">
                                <div className="flex items-center hover:translate-x-1 transition-transform">
                                    <Mail className="h-6 w-6 text-indigo-300 mr-4 shrink-0" />
                                    <span className="font-semibold break-all text-sm md:text-base">support.smart.study.analyzer@kgr.ac.in</span>
                                </div>
                                <div className="flex items-center hover:translate-x-1 transition-transform">
                                    <Phone className="h-6 w-6 text-indigo-300 mr-4 shrink-0" />
                                    <span className="font-semibold">+91 98765 43210</span>
                                </div>
                                <div className="flex items-start hover:translate-x-1 transition-transform">
                                    <MapPin className="h-6 w-6 text-indigo-300 mr-4 shrink-0 mt-1" />
                                    <div className="font-semibold text-sm md:text-base">
                                        <p>KG Reddy College of Engineering & Technology</p>
                                        <p className="font-normal text-sm text-indigo-100 mt-1 leading-relaxed">
                                            Beside Moinabad Police Station, Moinabad<br />
                                            Ranga Reddy District, Telangana, 501504
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="md:w-1/2 p-10">
                            <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Name</label>
                                    <input type="text" className="w-full mt-1 px-4 py-2 rounded-lg bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" placeholder="Jane Doe" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Email</label>
                                    <input type="email" className="w-full mt-1 px-4 py-2 rounded-lg bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none" placeholder="jane@example.com" />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Message</label>
                                    <textarea rows="4" className="w-full mt-1 px-4 py-2 rounded-lg bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none" placeholder="How can we help?"></textarea>
                                </div>
                                <button type="submit" className="w-full py-3 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg transition-transform hover:-translate-y-0.5">Send Message</button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer / CTA */}
            <footer className="bg-indigo-900 dark:bg-slate-950 py-16 text-center text-white border-t border-indigo-800 dark:border-slate-900">
                <div className="max-w-4xl mx-auto px-4">
                    <h2 className="text-3xl font-bold mb-6">Ready to transform your academic journey?</h2>
                    <p className="text-indigo-200 mb-10 text-lg">Join the smartest students and proactive faculty building better learning habits today.</p>
                    <Link to="/register" className="px-8 py-4 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 font-bold shadow-xl transition-all hover:-translate-y-1 inline-block">
                        Create your free account
                    </Link>
                    <div className="mt-16 pt-8 border-t border-indigo-800/50 dark:border-slate-800 text-indigo-300 dark:text-slate-500 text-sm">
                        &copy; 2026 Smart.Study Pattern Analyzer. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
