
import React, { useMemo, useEffect, useState, useRef } from 'react';
import { QuizResults } from '../types';
import Button from './Button';
import { db } from '../services/db';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface CertificateProps {
  results: QuizResults;
  onBack: () => void;
}

export function Certificate({ results, onBack }: CertificateProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  const certId = useMemo(() => {
    if (results.certId) return results.certId;
    const randomPart = Math.floor(Math.random() * 9000 + 1000);
    const scorePart = results.score.toString().padStart(3, '0');
    return `FE-${randomPart}-${scorePart}`;
  }, [results.score, results.certId]);

  useEffect(() => {
    if (!results.certId) {
      db.saveCertificate(certId, {
        ...results,
        certId: certId
      });
    }
  }, [certId, results]);

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    setIsDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#0a0a0a',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [1000, 700]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, 1000, 700);
      pdf.save(`CODE-ZERO-CERT-${results.userName.replace(/\s+/g, '-')}.pdf`);
    } catch (error) {
      console.error('PDF Error:', error);
      alert('PDF-ის გენერირებისას დაფიქსირდა შეცდომა.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-center py-8 px-4 bg-[#050505] min-h-screen overflow-x-hidden animate-fade-in">
      
      <div className="relative flex justify-center items-center w-full cert-viewport-container">
          <div className="cert-scaler-wrapper animate-cert-entry">
              <div ref={certRef} className="certificate-body" id="certificate-print-area">
                <div className="bg-texture"></div>
                
                <div className="corner corner-tl"></div>
                <div className="corner corner-tr"></div>
                <div className="corner corner-bl"></div>
                <div className="corner corner-br"></div>

                <div className="content">
                    <div className="logo-section animate-slide-down">
                        <div className="logo-icon">
                            <svg viewBox="0 0 24 24">
                                <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.5L18.5 7 12 9.5 5.5 7 12 4.5zM4 8.5l7 3.5v7.5l-7-3.5v-7.5zm9 11v-7.5l7-3.5v7.5l-7 3.5z"/>
                            </svg>
                        </div>
                        <div className="logo-text">Codezero</div>
                    </div>

                    <h1 className="main-title animate-slide-down" style={{animationDelay: '0.1s'}}>CERTIFICATE</h1>

                    <div className="recipient-line animate-slide-up" style={{animationDelay: '0.2s'}}>
                        <span className="recipient-name">{results.userName}</span> წარმატებით დაასრულა<br />
                        სასერტიფიკატო პროგრამა: <span className="program-name">Web Development (HTML5, CSS3, JS ES6+)</span><br />
                        ორგანიზებული <span className="text-white/80">Codezero Academy</span>-ის მიერ.
                    </div>

                    <div className="training-section animate-slide-up" style={{animationDelay: '0.3s'}}>
                        <div className="training-title uppercase tracking-widest">პროგრამა მოიცავდა შემდეგ საკითხებს:</div>
                        <div className="training-list">
                            HTML5 სემანტიკა, CSS3 Flexbox & Grid, JavaScript ES6+ სტანდარტები<br />
                            React.js საფუძვლები, TypeScript ინტეგრაცია, API-ებთან მუშაობა<br />
                            Responsive დიზაინი, Tailwind CSS, ოპტიმიზაცია და ფერფორმანსი
                        </div>
                    </div>

                    <div className="recognition animate-slide-up" style={{animationDelay: '0.4s'}}>
                        სერთიფიკატი გაცემულია კანდიდატის მიერ გამოვლენილი პრაქტიკული უნარების საფუძველზე
                    </div>

                    <div className="footer animate-slide-up" style={{animationDelay: '0.5s'}}>
                        <div className="signature-block">
                            <div className="sig-value">{results.date}</div>
                            <div className="sig-label">თარიღი</div>
                        </div>

                        <div className="signature-block">
                            <div className="sig-value italic font-serif" style={{color: '#6488ff'}}>დავით უგულავა</div>
                            <div className="sig-label">კურსის ორგანიზატორი</div>
                        </div>
                    </div>

                    <div className="cert-number">Certificate No. {certId}</div>
                </div>
              </div>
          </div>
      </div>

      <div className="flex flex-wrap gap-4 justify-center no-print max-w-4xl mt-12 mb-16 z-20 animate-fade-in" style={{animationDelay: '0.7s'}}>
        <Button onClick={handleDownloadPDF} variant="primary" className="min-w-[180px] !bg-[#6488ff] !text-white" disabled={isDownloading}>
          {isDownloading ? 'გენერირება...' : 'PDF ჩამოტვირთვა'}
        </Button>
        <Button onClick={onBack} variant="ghost" className="min-w-[150px] text-white/30 hover:text-white">
          გასვლა
        </Button>
      </div>

      <style>{`
        @keyframes certEntry {
            from { opacity: 0; transform: scale(0.98) translateY(20px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideDown {
            from { opacity: 0; transform: translateY(-15px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
            from { opacity: 0; transform: translateY(15px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }

        .animate-cert-entry { animation: certEntry 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-slide-down { opacity: 0; animation: slideDown 0.6s ease-out forwards; }
        .animate-slide-up { opacity: 0; animation: slideUp 0.6s ease-out forwards; }
        .animate-fade-in { opacity: 0; animation: fadeIn 1s ease-out forwards; }

        .cert-viewport-container { height: 700px; }
        .cert-scaler-wrapper { width: 1000px; height: 700px; transform-origin: center center; flex-shrink: 0; }
        @media (max-width: 1040px) {
            .cert-scaler-wrapper { transform: scale(calc(100vw / 1100)); }
            .cert-viewport-container { height: calc(700px * (100vw / 1100)); }
        }

        .certificate-body {
            width: 1000px;
            height: 700px;
            background: linear-gradient(135deg, #0d0d1a 0%, #0a0a14 40%, #0f0d18 70%, #08080f 100%);
            position: relative;
            overflow: hidden;
            border: 1px solid rgba(100, 100, 255, 0.3);
            box-shadow: 0 40px 100px rgba(0,0,0,0.5), 0 0 40px rgba(100, 136, 255, 0.1);
        }

        .bg-texture {
            position: absolute;
            inset: 0;
            background: 
                radial-gradient(ellipse at 0% 0%, rgba(100, 120, 255, 0.08) 0%, transparent 50%),
                radial-gradient(ellipse at 100% 100%, rgba(180, 100, 255, 0.06) 0%, transparent 50%),
                radial-gradient(ellipse at 100% 0%, rgba(80, 100, 200, 0.04) 0%, transparent 40%),
                radial-gradient(ellipse at 0% 100%, rgba(150, 80, 220, 0.04) 0%, transparent 40%);
            pointer-events: none;
            z-index: 1;
        }

        .corner {
            position: absolute;
            width: 80px;
            height: 80px;
            pointer-events: none;
            z-index: 5;
        }

        .corner-tl { top: 20px; left: 20px; border-left: 3px solid rgba(100, 140, 255, 0.5); border-top: 3px solid rgba(100, 140, 255, 0.5); }
        .corner-tr { top: 20px; right: 20px; border-right: 3px solid rgba(100, 140, 255, 0.5); border-top: 3px solid rgba(100, 140, 255, 0.5); }
        .corner-bl { bottom: 20px; left: 20px; border-left: 3px solid rgba(100, 140, 255, 0.5); border-bottom: 3px solid rgba(100, 140, 255, 0.5); }
        .corner-br { bottom: 20px; right: 20px; border-right: 3px solid rgba(100, 140, 255, 0.5); border-bottom: 3px solid rgba(100, 140, 255, 0.5); }

        .content {
            position: relative;
            z-index: 10;
            height: 100%;
            padding: 40px 80px;
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .logo-section {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
        }

        .logo-icon {
            width: 38px;
            height: 38px;
            background: linear-gradient(135deg, #6488ff 0%, #a855f7 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            box-shadow: 0 0 15px rgba(100, 136, 255, 0.4);
        }

        .logo-icon svg { width: 22px; height: 22px; fill: #ffffff; }

        .logo-text {
            font-family: 'Montserrat', sans-serif;
            font-weight: 800;
            font-size: 22px;
            color: #ffffff;
            letter-spacing: 2px;
            text-transform: uppercase;
        }

        .main-title {
            font-family: 'Montserrat', sans-serif;
            font-weight: 800;
            font-style: italic;
            font-size: 56px;
            color: #6488ff;
            letter-spacing: 6px;
            text-transform: uppercase;
            margin-bottom: 20px;
            text-shadow: 0 0 40px rgba(100, 136, 255, 0.3);
        }

        .recipient-line {
            font-family: 'Open Sans', sans-serif;
            font-size: 17px;
            color: #d0d2d8;
            text-align: center;
            margin-bottom: 25px;
            line-height: 1.6;
            max-width: 800px;
        }

        .recipient-name {
            font-family: 'Montserrat', sans-serif;
            font-weight: 800;
            color: #fff;
            font-size: 30px;
            display: block;
            margin-bottom: 5px;
            text-shadow: 0 0 20px rgba(100, 136, 255, 0.3);
        }

        .program-name {
            font-family: 'Montserrat', sans-serif;
            font-weight: 700;
            font-style: italic;
            color: #a78bfa;
        }

        .training-section {
            text-align: center;
            margin-bottom: 25px;
            background: rgba(100, 136, 255, 0.03);
            padding: 15px 35px;
            border-radius: 4px;
            border: 1px solid rgba(100, 136, 255, 0.05);
        }

        .training-title {
            font-family: 'Montserrat', sans-serif;
            font-weight: 800;
            font-size: 12px;
            color: #6488ff;
            margin-bottom: 10px;
        }

        .training-list {
            font-family: 'Open Sans', sans-serif;
            font-size: 12px;
            color: #a8b0b8;
            line-height: 1.8;
            text-align: center;
        }

        .recognition {
            font-family: 'Open Sans', sans-serif;
            font-style: italic;
            font-size: 12px;
            color: #8a8d95;
            padding: 12px 0;
            border-top: 1px solid rgba(100, 136, 255, 0.15);
            border-bottom: 1px solid rgba(100, 136, 255, 0.15);
            width: 100%;
            max-width: 600px;
            text-align: center;
            margin-bottom: 30px;
        }

        .footer {
            margin-top: auto;
            width: 100%;
            display: flex;
            justify-content: space-around;
            align-items: flex-end;
            max-width: 700px;
            padding-bottom: 15px;
        }

        .signature-block {
            text-align: center;
            flex: 1;
        }

        .sig-value {
            font-family: 'Montserrat', sans-serif;
            font-size: 15px;
            color: #d0d2d8;
            padding-bottom: 8px;
            border-bottom: 1px solid rgba(100, 136, 255, 0.3);
            min-width: 170px;
            margin-bottom: 8px;
            display: inline-block;
        }

        .sig-label {
            font-family: 'Open Sans', sans-serif;
            font-size: 11px;
            color: #6a6d75;
            text-transform: uppercase;
            letter-spacing: 2px;
        }

        .cert-number {
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            font-family: 'Space Mono', monospace;
            font-size: 10px;
            color: #4a4d5a;
            letter-spacing: 2px;
        }

        @media print {
            .certificate-body { border: none; box-shadow: none; }
            .no-print { display: none !important; }
        }
      `}</style>
    </div>
  );
}
