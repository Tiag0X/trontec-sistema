import React from 'react';
import { motion } from 'motion/react';
import {
  Shield, Target, Lightbulb, CheckCircle2, TrendingUp, Building, Users,
  DollarSign, FileText, Clock, ArrowRight, Lock, Check
} from 'lucide-react';
import { ProposalData } from '../types';

const isPrint = new URLSearchParams(window.location.search).get('print') === 'true';

const FadeIn = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number, key?: React.Key }) => {
  if (isPrint) {
    return <div className="opacity-100 translate-y-0">{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay }}
    >
      {children}
    </motion.div>
  );
};

interface ProposalViewProps {
  proposal: ProposalData;
  token: string | null;
  isDownloading: boolean;
  onDownloadPDF: () => void;
  onOpenLogin: () => void;
}

export const ProposalView: React.FC<ProposalViewProps> = ({
  proposal,
  token,
  isDownloading,
  onDownloadPDF,
  onOpenLogin
}) => {
  return (
    <>
      {!isPrint && (
        <nav className={`sticky ${token ? 'top-[88px] sm:top-12' : 'top-0'} z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 no-print`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src="/logo.png" 
                alt="Trontec Logo" 
                className="w-10 h-10 rounded-lg shadow-md object-cover" 
                referrerPolicy="no-referrer" 
              />
              <span className="text-2xl font-bold text-brand-dark tracking-tight uppercase">{proposal.meta.companyName || 'TRONTEC AUTOMAÇÃO'}</span>
            </div>
            <div className="hidden xl:flex gap-8 text-sm font-medium text-slate-600 uppercase tracking-wide">
              <a href="#apresentacao" className="hover:text-brand-blue transition-colors">Apresentação</a>
              <a href="#escopo" className="hover:text-brand-blue transition-colors">Escopo</a>
              <a href="#investimento" className="hover:text-brand-blue transition-colors">Investimento</a>
            </div>
            <div className="hidden xl:flex items-center gap-4">
              <a href="https://wa.me/555130610427" target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-brand-dark font-bold text-sm uppercase tracking-wide transition-colors">
                Falar com Consultor
              </a>
              <button 
                onClick={onDownloadPDF}
                disabled={isDownloading}
                className="bg-brand-blue hover:bg-brand-blue-dark text-white px-6 py-2.5 rounded-full text-sm font-bold uppercase tracking-wide transition-colors shadow-lg shadow-brand-blue/30 disabled:opacity-50 flex items-center gap-2"
              >
                {isDownloading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Gerando...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    {proposal.nav.ctaLabel}
                  </>
                )}
              </button>
            </div>
          </div>
        </nav>
      )}

      {/* Hero Section */}
      <section className="relative bg-brand-dark text-white py-24 lg:py-32 overflow-hidden hero-print">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2000" 
            alt="Inteligência Artificial e Segurança" 
            className="w-full h-full object-cover opacity-30"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-dark via-brand-dark/80 to-transparent"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {isPrint ? (
            <div className="max-w-3xl opacity-100 translate-y-0">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-blue/20 text-brand-blue text-sm font-bold uppercase tracking-wider mb-6 border border-brand-blue/30">
                <Shield className="w-4 h-4" />
                {proposal.hero.badge}
              </div>
              <h1 className="text-4xl lg:text-6xl font-black tracking-tight mb-6 leading-tight">
                {proposal.hero.titlePrefix} <br/>
                <span className="text-brand-yellow">{proposal.hero.titleHighlight}</span>
              </h1>
              <p className="text-xl text-slate-300 mb-8 leading-relaxed font-light">
                {proposal.hero.subtitle}
              </p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-3xl"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-blue/20 text-brand-blue text-sm font-bold uppercase tracking-wider mb-6 border border-brand-blue/30">
                <Shield className="w-4 h-4" />
                {proposal.hero.badge}
              </div>
              <h1 className="text-4xl lg:text-6xl font-black tracking-tight mb-6 leading-tight">
                {proposal.hero.titlePrefix} <br/>
                <span className="text-brand-yellow">{proposal.hero.titleHighlight}</span>
              </h1>
              <p className="text-xl text-slate-300 mb-8 leading-relaxed font-light">
                {proposal.hero.subtitle}
              </p>
              {!isPrint && (
                <div className="flex flex-wrap gap-4 no-print">
                  <a href="#proposta" className="bg-brand-blue hover:bg-brand-blue-dark text-white px-8 py-4 rounded-lg font-bold uppercase tracking-wide flex items-center gap-2 transition-colors shadow-lg shadow-brand-blue/20">
                    <ArrowRight className="w-5 h-5" /> {proposal.hero.primaryCtaLabel}
                  </a>
                  <button
                    onClick={onDownloadPDF}
                    disabled={isDownloading}
                    className="bg-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-lg font-bold uppercase tracking-wide flex items-center gap-2 transition-colors border border-white/20 disabled:opacity-50"
                  >
                    <FileText className="w-5 h-5" /> {isDownloading ? 'Gerando...' : proposal.hero.secondaryCtaLabel}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* 1. Apresentação Institucional */}
      <section id="apresentacao" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <FadeIn>
              <h2 className="text-3xl lg:text-4xl font-black text-brand-dark mb-6">{proposal.presentation.title}</h2>
              <div className="w-20 h-1.5 bg-brand-yellow mb-8 rounded-full"></div>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                {proposal.presentation.body}
              </p>
              <div className="grid grid-cols-2 gap-8">
                {proposal.presentation.stats.map((stat, i) => (
                  <div key={i} className="border-l-4 border-brand-blue pl-4">
                    <div className="text-4xl font-black text-brand-dark mb-1">{stat.value}</div>
                    <div className="text-sm font-bold text-slate-500 uppercase tracking-wide">{stat.label}</div>
                  </div>
                ))}
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="relative pb-12 lg:pb-0">
                <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl bg-brand-dark">
                  <img 
                    src="https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=1000" 
                    alt="Central de Monitoramento Trontec" 
                    className="w-full h-full object-cover opacity-90"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute bottom-0 right-0 lg:-bottom-8 lg:-left-8 bg-brand-blue text-white p-8 rounded-3xl shadow-xl max-w-xs">
                  <Shield className="w-10 h-10 mb-4" />
                  <p className="font-bold text-lg leading-snug">Referência em segurança e eficiência operacional.</p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 2. Entendimento e Solução */}
      <section id="proposta" className="py-24 bg-slate-50 relative">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            <FadeIn>
              <div className="bg-white p-10 lg:p-12 rounded-3xl shadow-sm border border-slate-100 h-full">
                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-8">
                  <Target className="w-7 h-7 text-brand-blue" />
                </div>
                <h3 className="text-2xl font-black text-brand-dark mb-4">{proposal.understanding.title}</h3>
                <p className="text-slate-600 leading-relaxed text-lg">
                  {proposal.understanding.body}
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="bg-brand-dark text-white p-10 lg:p-12 rounded-3xl shadow-xl h-full relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                  <Lightbulb className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                  <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-8 backdrop-blur-sm">
                    <Lightbulb className="w-7 h-7 text-brand-yellow" />
                  </div>
                  <h3 className="text-2xl font-black mb-4">{proposal.solution.title}</h3>
                  <p className="text-slate-300 leading-relaxed text-lg">
                    {proposal.solution.body}
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 3. Escopo e Diferenciais */}
      <section id="escopo" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            <FadeIn>
              <h2 className="text-3xl font-black text-brand-dark mb-6">{proposal.scope.title}</h2>
              <p className="text-lg text-slate-600 mb-8">{proposal.scope.subtitle}</p>
              <div className="space-y-4">
                {proposal.scope.items.map((item, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                    <div className="mt-1 bg-brand-blue/10 p-1 rounded-full">
                      <CheckCircle2 className="w-5 h-5 text-brand-blue" />
                    </div>
                    <span className="text-slate-700 font-medium text-lg">{item}</span>
                  </div>
                ))}
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <h2 className="text-3xl font-black text-brand-dark mb-6">{proposal.differentials.title}</h2>
              <p className="text-lg text-slate-600 mb-8">{proposal.differentials.body}</p>
              <div className="grid sm:grid-cols-2 gap-4">
                {proposal.differentials.items.map((item, i) => (
                  <div key={i} className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <TrendingUp className="w-6 h-6 text-brand-yellow mb-3" />
                    <span className="text-slate-800 font-bold leading-snug block">{item}</span>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 4. Benefícios */}
      <section className="py-24 bg-brand-dark text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-5xl font-black mb-6">{proposal.benefits.title}</h2>
            <p className="text-xl text-slate-300">{proposal.benefits.subtitle}</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {proposal.benefits.items.map((item, i) => (
              <FadeIn key={i} delay={i * 0.1}>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors h-full flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-brand-blue rounded-full flex items-center justify-center mb-6">
                    <Check className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-lg font-medium text-slate-200">{item}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Responsabilidades */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8">
            <FadeIn>
              <div className="bg-white p-10 rounded-3xl shadow-sm border-t-4 border-brand-blue h-full">
                <Building className="w-10 h-10 text-brand-blue mb-6" />
                <h3 className="text-2xl font-black text-brand-dark mb-4">{proposal.responsibilities.trontecTitle}</h3>
                <p className="text-slate-600 leading-relaxed text-lg">
                  {proposal.responsibilities.trontecBody}
                </p>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="bg-white p-10 rounded-3xl shadow-sm border-t-4 border-brand-yellow h-full">
                <Users className="w-10 h-10 text-brand-yellow mb-6" />
                <h3 className="text-2xl font-black text-brand-dark mb-4">{proposal.responsibilities.clientTitle}</h3>
                <p className="text-slate-600 leading-relaxed text-lg">
                  {proposal.responsibilities.clientBody}
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* 6. Investimento */}
      <section id="investimento" className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-5xl font-black text-brand-dark mb-6">{proposal.investment.title}</h2>
            <div className="w-24 h-1.5 bg-brand-yellow mx-auto rounded-full"></div>
          </div>

          <div className="space-y-6 mb-12">
            <FadeIn>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-8 rounded-3xl bg-slate-50 border border-slate-100">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center shrink-0">
                  <Clock className="w-8 h-8 text-brand-blue" />
                </div>
                <div className="text-center sm:text-left flex-1">
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-1">{proposal.investment.timelineTitle}</h4>
                  <div className="text-2xl font-black text-brand-dark mb-2">{proposal.investment.timelineValue}</div>
                  <p className="text-slate-600">{proposal.investment.timelineDetails}</p>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.1}>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-8 rounded-3xl bg-brand-blue text-white shadow-xl shadow-brand-blue/20">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shrink-0">
                  <DollarSign className="w-8 h-8 text-white" />
                </div>
                <div className="text-center sm:text-left flex-1">
                  <h4 className="text-sm font-bold text-brand-blue-light uppercase tracking-wide mb-1">{proposal.investment.monthlyLabel}</h4>
                  <div className="text-4xl font-black mb-2">{proposal.investment.monthlyValue}</div>
                </div>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 p-8 rounded-3xl bg-slate-50 border border-slate-100">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center shrink-0">
                  <FileText className="w-8 h-8 text-brand-dark" />
                </div>
                <div className="text-center sm:text-left flex-1">
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-1">{proposal.investment.setupLabel}</h4>
                  <div className="text-2xl font-black text-brand-dark mb-2">{proposal.investment.setupValue}</div>
                </div>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.3}>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-amber-900 text-sm">
              <strong className="block mb-2 text-amber-950 uppercase tracking-wide">{proposal.investment.conditionsTitle}</strong>
              {proposal.investment.conditionsBody}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* 7. Encerramento */}
      <section className="py-24 bg-brand-dark text-center px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="max-w-3xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-yellow/20 text-brand-yellow text-sm font-bold uppercase tracking-wider mb-8 border border-brand-yellow/30">
            <Clock className="w-4 h-4" />
            {proposal.closing.validityLabel}
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-6">{proposal.closing.title}</h2>
          <p className="text-xl text-slate-300 mb-12 leading-relaxed">
            {proposal.closing.body}
          </p>

          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 md:p-12 border border-white/10 mb-12">
            <h3 className="text-2xl font-bold text-white mb-4">{proposal.closing.ctaTitle}</h3>
            <p className="text-slate-300 mb-8">{proposal.closing.ctaBody}</p>
            <a 
              href={proposal.closing.ctaUrl} 
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-brand-yellow hover:bg-yellow-400 text-brand-dark px-10 py-5 rounded-xl font-black uppercase tracking-wide transition-colors shadow-xl shadow-brand-yellow/20 text-lg w-full sm:w-auto"
            >
              {proposal.closing.ctaLabel}
            </a>
          </div>

          <div className="grid sm:grid-cols-3 gap-8 text-slate-300 pt-8 border-t border-white/10">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-2">{proposal.closing.contactTitle}</p>
              <p className="font-bold text-white">{proposal.closing.contactName}</p>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-2">E-mail</p>
              <a href={`mailto:${proposal.closing.contactEmail}`} className="font-bold text-white hover:text-brand-yellow transition-colors">{proposal.closing.contactEmail}</a>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-slate-500 mb-2">Telefone</p>
              <a href={`https://wa.me/${proposal.closing.contactPhone.replace(/\D/g,'')}`} target="_blank" rel="noopener noreferrer" className="font-bold text-white hover:text-brand-yellow transition-colors">{proposal.closing.contactPhone}</a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-dark py-12 border-t border-[#1a1a1a] text-center text-slate-500 text-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-center gap-3 mb-6">
            <img 
              src="/logo.png" 
              alt="Trontec Logo" 
              className="w-8 h-8 rounded-md object-cover" 
              referrerPolicy="no-referrer" 
            />
            <span className="text-2xl font-black text-white tracking-tight uppercase">{proposal.meta.companyName || 'TRONTEC AUTOMAÇÃO'}</span>
          </div>
          <p className="font-medium flex items-center justify-center gap-1">
            &copy; {new Date().getFullYear()} Desenvolvido por Autonexus.
            {!token && (
              <button onClick={onOpenLogin} className="ml-2 text-slate-700 hover:text-white transition-colors" title="Acesso Restrito">
                <Lock className="w-3 h-3" />
              </button>
            )}
          </p>
          {!isPrint && (
            <div className="mt-8 no-print">
              <button 
                onClick={onDownloadPDF} 
                disabled={isDownloading}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-full font-bold text-sm uppercase tracking-wide transition-all disabled:opacity-50"
              >
                <FileText className="w-4 h-4" />
                {isDownloading ? 'Gerando PDF...' : proposal.closing.footerDownloadLabel}
              </button>
            </div>
          )}
        </div>
      </footer>

      {/* Floating Action Button for PDF (Mobile) */}
      {!isPrint && (
        <div className="fixed bottom-6 right-6 z-50 md:hidden no-print">
          <button 
            onClick={onDownloadPDF}
            disabled={isDownloading}
            className="bg-brand-blue text-white p-4 rounded-full shadow-2xl shadow-brand-blue/40 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
            aria-label="Baixar PDF"
          >
            {isDownloading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <FileText className="w-6 h-6" />
            )}
          </button>
        </div>
      )}
    </>
  );
};
