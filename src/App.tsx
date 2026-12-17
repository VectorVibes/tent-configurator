import { useState, type ChangeEvent } from 'react';
import { TentViewer } from './components/TentViewer';
import { DEFAULT_CONFIG, type TentConfig, type TentSize } from './types';
import { buildShopifyCartPayload, calculateTentPrice } from './services/pricing';
import { exportConfigurationPdf } from './services/pdfExport';

const SIZES: TentSize[] = ['5x5', '6.5x6.5', '8x8'];

// holds the tent choices and renders the controls next to the 3D view
export function App() {
  const [config, setConfig] = useState<TentConfig>(DEFAULT_CONFIG);
  const [cartMessage, setCartMessage] = useState<string | null>(null);

  const pricing = calculateTentPrice(config);

  const handleAddToCart = () => {
    const payload = buildShopifyCartPayload(config, pricing);
    console.log('Shopify Cart Payload:', payload);
    setCartMessage(`Added ${config.size} tent ($${pricing.total}) to cart!`);
  };

  const updateField = <K extends keyof TentConfig>(key: K, value: TentConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('logoDataUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        width: '100%',
        minHeight: '100vh',
        boxSizing: 'border-box',
      }}
    >
      {/* left panel with size, colors, text, logo, price, and action buttons */}
      <aside
        style={{
          flex: '1 1 310px',
          maxWidth: '360px',
          padding: '20px',
          background: '#ffffff',
          color: '#111827',
          borderRight: '1px solid #e5e7eb',
          display: 'flex',
          flexDirection: 'column',
          gap: '18px',
          overflowY: 'auto',
          fontFamily: 'system-ui, sans-serif',
          boxSizing: 'border-box',
        }}
      >
        {/* TentConfig */}
        <h2 style={{ margin: 0, fontSize: '18px', color: '#111827' }}>Canopy Tent Configurator</h2>
        {/* Tent size */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>
            Tent Size
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => updateField('size', size)}
                style={{
                  flex: 1,
                  padding: '8px 6px',
                  borderRadius: '6px',
                  border: config.size === size ? '2px solid #111827' : '1px solid #d1d5db',
                  background: config.size === size ? '#111827' : '#f9fafb',
                  color: config.size === size ? '#ffffff' : '#111827',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
        {/* colors */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span>Canopy Color</span>
            <input
              type="color"
              value={config.canopyColor}
              onChange={(e) => updateField('canopyColor', e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span>Trim / Valance Color</span>
            <input
              type="color"
              value={config.trimColor}
              onChange={(e) => updateField('trimColor', e.target.value)}
            />
          </label>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span>Frame / Legs Color</span>
            <input
              type="color"
              value={config.frameColor}
              onChange={(e) => updateField('frameColor', e.target.value)}
            />
          </label>
        </div>

        <div
          style={{
            borderTop: '1px solid #e5e7eb',
            paddingTop: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {/* Text Input */}
          <label style={{ fontSize: '13px', fontWeight: 600 }}>Custom Canopy Text</label>
          <input
            type="text"
            placeholder="Enter brand or event text"
            value={config.customText}
            onChange={(e) => updateField('customText', e.target.value)}
            style={{
              padding: '8px 10px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '13px',
              color: '#111827',
              background: '#ffffff',
            }}
          />

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
            <span>Text Color</span>
            <input
              type="color"
              value={config.textColor}
              onChange={(e) => updateField('textColor', e.target.value)}
            />
          </label>
          {/* Text Position */}
          <label style={{ fontSize: '13px' }}>
            <span>Text Vertical Position ({config.textY}%)</span>
            <input
              type="range"
              min={20}
              max={80}
              value={config.textY}
              onChange={(e) => updateField('textY', Number(e.target.value))}
              style={{ width: '100%', marginTop: '4px' }}
            />
          </label>
        </div>

        <div
          style={{
            borderTop: '1px solid #e5e7eb',
            paddingTop: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <label style={{ fontSize: '13px', fontWeight: 600 }}>Logo Image</label>
          <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ fontSize: '12px' }} />
          {config.logoDataUrl && (
            <button
              type="button"
              onClick={() => updateField('logoDataUrl', null)}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                background: '#f9fafb',
                color: '#111827',
                cursor: 'pointer',
                fontSize: '12px',
              }}
            >
              Remove Logo
            </button>
          )}
          {/* Remove Logo */}
        </div>

        <div
          style={{
            borderTop: '1px solid #e5e7eb',
            paddingTop: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {/* tentPrice */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
            <span>Base ({config.size})</span>
            <span>${pricing.basePrice}</span>
          </div>
          {pricing.textFee > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span>Custom Text</span>
              <span>+${pricing.textFee}</span>
            </div>
          )}
          {pricing.logoFee > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span>Logo Printing</span>
              <span>+${pricing.logoFee}</span>
            </div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '15px',
              fontWeight: 700,
              paddingTop: '4px',
            }}
          >
            <span>Total</span>
            <span>${pricing.total}</span>
          </div>
 {/* Add To Cart Button */}
          <button
            type="button"
            onClick={handleAddToCart}
            style={{
              marginTop: '6px',
              padding: '10px',
              borderRadius: '6px',
              border: 'none',
              background: '#111827',
              color: '#ffffff',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Add to Cart (Shopify)
          </button>
          {/* Download Button */}
          <button
            type="button"
            onClick={() => exportConfigurationPdf(config, pricing)}
            style={{
              padding: '10px',
              borderRadius: '6px',
              border: '1px solid #111827',
              background: '#ffffff',
              color: '#111827',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            Download Production PDF
          </button>
          {cartMessage && (
            <div style={{ fontSize: '12px', color: '#15803d', fontWeight: 500 }}>
              {cartMessage}
            </div>
          )}
        </div>
      </aside>

      <main style={{ flex: '1 1 500px', minHeight: '60vh', height: '100vh' }}>
        <TentViewer config={config} />
      </main>
    </div>
  );
}

export default App;