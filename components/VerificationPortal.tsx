
import React, { useState, useEffect, useRef } from 'react';
import Button from './Button';
import { db } from '../services/db';
import { QuizResults } from '../types';
import { Html5Qrcode } from 'html5-qrcode';

interface VerificationPortalProps {
  onVerify: (results: QuizResults) => void;
  onBack: () => void;
}

export const VerificationPortal: React.FC<VerificationPortalProps> = ({ onVerify, onBack }) => {
  const [certId, setCertId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const handleSearch = (idToSearch?: string) => {
    const targetId = (idToSearch || certId).trim();
    if (!targetId) return;
    
    setLoading(true);
    setError('');

    db.getCertificate(targetId, (data) => {
      setLoading(false);
      if (data) {
        onVerify(data);
      } else {
        setError('სერტიფიკატი მოცემული ID-ით ვერ მოიძებნა.');
      }
    });
  };

  const startScanner = async () => {
    setIsScanning(true);
    setError('');
    
    setTimeout(async () => {
      try {
        const scanner = new Html5Qrcode("reader");
        scannerRef.current = scanner;
        
        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            if (decodedText.includes('v=')) {
              try {
                const url = new URL(decodedText);
                const v = url.searchParams.get('v');
                if (v) {
                  const decodedStr = decodeURIComponent(atob(v).split('').map(c => 
                    '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
                  ).join(''));
                  const decoded = JSON.parse(decodedStr);
                  stopScanner();
                  onVerify(decoded);
                  return;
                }
              } catch (e) {
                console.error("Failed to parse QR URL", e);
              }
            }
            stopScanner();
            handleSearch(decodedText);
          },
          () => {}
        );
      } catch (err) {
        setError('კამერასთან დაკავშირება ვერ მოხერხდა.');
        setIsScanning(false);
      }
    }, 100);
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current = null;
      } catch (e) {
        console.error("Scanner stop error", e);
      }
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="max-w-2xl w-full space-y-12 text-center relative z-10">
        <div className="space-y-4">
          <div className="flex justify-center mb-6">
             <div className="w-16 h-16 border-2 border-cyber-cyan rotate-45 flex items-center justify-center shadow-[0_0_15px_rgba(0,242,254,0.3)]">
                <div className="-rotate-45 font-bold text-cyber-cyan text-xl">V</div>
             </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-black italic tracking-widest text-white uppercase">
            CERT_VALIDATION
          </h1>
          <p className="text-white/40 font-mono text-xs uppercase tracking-[0.3em]">
            Input serial identifier or initiate optical scan
          </p>
        </div>

        <div className="cyber-border bg-cyber-dark p-10 md:p-16 space-y-8">
          {isScanning ? (
            <div className="space-y-6">
              <div id="reader" className="w-full overflow-hidden rounded-sm border border-cyber-cyan/30"></div>
              <Button onClick={stopScanner} variant="outline" className="w-full">Abort Scan</Button>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="SERIAL_NO: FE-0000-000"
                    value={certId}
                    onChange={(e) => setCertId(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    className="w-full bg-transparent border-b border-white/10 py-5 text-2xl font-mono text-center outline-none focus:border-cyber-cyan transition-all text-white placeholder:text-white/10"
                  />
                </div>
                {error && <p className="text-cyber-pink text-[10px] font-mono uppercase tracking-widest animate-pulse">{error}</p>}
              </div>

              <div className="flex flex-col gap-6">
                <Button 
                  onClick={() => handleSearch()} 
                  variant="primary" 
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? 'QUERYING_DB...' : 'VALIDATE_IDENTITY'}
                </Button>
                
                <div className="flex items-center gap-4 py-2">
                  <div className="flex-1 h-px bg-white/5"></div>
                  <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest italic">OR</span>
                  <div className="flex-1 h-px bg-white/5"></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Button onClick={startScanner} variant="secondary" className="text-[9px]">
                      Optical Scan
                    </Button>
                    <Button onClick={onBack} variant="ghost" className="text-[9px]">
                      Return
                    </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
