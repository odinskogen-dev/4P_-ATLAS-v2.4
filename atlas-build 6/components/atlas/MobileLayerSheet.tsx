'use client';

import { AtlasLayer, LayerId } from '@/types/atlas';

interface MobileLayerSheetProps {
  open: boolean;
  onClose: () => void;
  layers: AtlasLayer[];
  onToggle: (id: LayerId) => void;
}

const LAYER_COLORS: Record<LayerId, string> = {
  'living-systems': '#2E2EFF',
  'key-species': '#3CD6CE',
  'threats': '#FF5023',
  'solutions': '#3AE86F',
  'missions': '#C8FF6B',
  'partners': '#ADDD00',
  'funding-gaps': '#FF7D50',
  'impact-units': '#3AE86F',
};

export default function MobileLayerSheet({
  open,
  onClose,
  layers,
  onToggle,
}: MobileLayerSheetProps) {
  if (!open) return null;

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 40,
          backdropFilter: 'blur(4px)',
        }}
      />

      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: '#050505',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '12px 12px 0 0',
          zIndex: 50,
          maxHeight: '85vh',
          overflowY: 'auto',
          animation: 'slideUp 0.3s ease-out',
          padding: '16px',
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <h3
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.8)',
              marginBottom: '12px',
            }}
          >
            Layers
          </h3>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)' }}>
            Toggle layers to control what appears on the globe
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {layers.map((layer) => (
            <button
              key={layer.id}
              onClick={() => {
                onToggle(layer.id);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: layer.active ? `${LAYER_COLORS[layer.id]}10` : 'transparent',
                border: layer.active
                  ? `1px solid ${LAYER_COLORS[layer.id]}`
                  : '1px solid rgba(255,255,255,0.1)',
                padding: '12px',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              <div
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  background: layer.active ? LAYER_COLORS[layer.id] : 'transparent',
                  border: `2px solid ${LAYER_COLORS[layer.id]}`,
                  flexShrink: 0,
                  opacity: layer.active ? 1 : 0.4,
                  boxShadow: layer.active
                    ? `0 0 8px ${LAYER_COLORS[layer.id]}60`
                    : 'none',
                }}
              />
              <div style={{ textAlign: 'left', flex: 1 }}>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: layer.active ? 600 : 400,
                    color: layer.active
                      ? 'rgba(255,255,255,0.9)'
                      : 'rgba(255,255,255,0.4)',
                  }}
                >
                  {layer.label}
                </div>
                <div style={{ fontSize: '9px', color: 'rgba(255,255,255,0.25)' }}>
                  {layer.description}
                </div>
              </div>
            </button>
          ))}
        </div>

        <style>{`
          @keyframes slideUp {
            from {
              transform: translateY(100%);
            }
            to {
              transform: translateY(0);
            }
          }
        `}</style>
      </div>
    </>
  );
}
