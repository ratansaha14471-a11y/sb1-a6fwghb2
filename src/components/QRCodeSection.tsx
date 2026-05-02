import { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Copy, Check, Download, Printer } from 'lucide-react';

interface QRCodeSectionProps {
  galleryUrl: string;
}

export default function QRCodeSection({ galleryUrl }: QRCodeSectionProps) {
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(galleryUrl);
    } catch {
      const input = document.createElement('input');
      input.value = galleryUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQR = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = 800;
      canvas.height = 800;
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 800, 800);
        ctx.drawImage(img, 50, 50, 700, 700);
      }
      const pngUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'ratan-saha-wedding-gallery-qr.png';
      link.href = pngUrl;
      link.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const printQR = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>QR Code - Ratan Saha Wedding Shoot</title>
          <style>
            body { margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; font-family: Georgia, serif; }
            h1 { font-size: 24px; color: #1a1a1a; margin-bottom: 4px; }
            h2 { font-size: 18px; color: #b87a20; font-style: italic; margin-top: 0; margin-bottom: 24px; }
            .qr { border: 3px solid #e4b43e; padding: 24px; border-radius: 12px; }
            p { margin-top: 16px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <h1>Ratan Saha</h1>
          <h2>Wedding Shoot</h2>
          <div class="qr">${svgData}</div>
          <p>Scan to view the wedding gallery</p>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 sm:p-6 shadow-sm">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="w-8 h-8 rounded-lg bg-gold-50 flex items-center justify-center">
          <QrCode className="w-4 h-4 text-gold-600" />
        </div>
        <h3 className="text-base font-serif text-gray-900">Gallery QR Code</h3>
      </div>
      <p className="text-sm text-gray-400 mb-6 font-light">
        Print this QR code and place it at wedding events. Guests scan to view all photos instantly.
        The QR code never changes -- new photos appear automatically.
      </p>

      <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
        {/* QR Code */}
        <div ref={qrRef} className="shrink-0">
          <div className="inline-block p-4 bg-white rounded-xl border-2 border-gold-200 shadow-sm">
            <QRCodeSVG
              value={galleryUrl}
              size={180}
              bgColor="#ffffff"
              fgColor="#1a1a1a"
              level="H"
              includeMargin={false}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex-1 space-y-3 w-full">
          <div className="flex gap-2">
            <button
              onClick={downloadQR}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
            <button
              onClick={printQR}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={galleryUrl}
              className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg bg-cream-50 text-gray-500 truncate"
            />
            <button
              onClick={copyLink}
              className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg transition-all shrink-0 ${
                copied
                  ? 'bg-green-50 text-green-600 border border-green-200'
                  : 'bg-gold-50 text-gold-700 border border-gold-200 hover:bg-gold-100'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <p className="text-xs text-gray-400 font-light">
            This link is permanent. Share it or print the QR code -- it will always show the latest gallery.
          </p>
        </div>
      </div>
    </div>
  );
}
