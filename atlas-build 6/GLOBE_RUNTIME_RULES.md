# 4PLANET ATLAS Globe Runtime Rules

## Core Rule: No Imperative globe.gl

The app crashed in production because code used imperative `globe.gl` lifecycle management, which conflicts with React/Next's DOM control.

**Status**: REPAIRED (v2.4 patch 1)  
**Tested**: ✅ No banned patterns  
**Enforced**: ✅ `npm run check:globe` runs before build

---

## Rules (MUST FOLLOW)

### 1. Use `react-globe.gl` Only
```tsx
// ✅ CORRECT
import Globe from 'react-globe.gl';
<Globe ref={globeRef} ... />

// ❌ WRONG
import Globe from 'globe.gl';
const globe = Globe()(containerRef.current);
```

### 2. Never Import `globe.gl` Directly
```tsx
// ❌ BANNED - This caused the runtime crash
const Globe = (await import('globe.gl')).default;
const globe = Globe({ animateIn: false })(containerRef.current);

// ✅ OK - Imported only via react-globe.gl
import Globe from 'react-globe.gl';
```

### 3. Use React Component, Not Imperative DOM
```tsx
// ✅ CORRECT - JSX component
<Globe
  ref={globeRef}
  width={width}
  height={height}
  pointsData={points}
  onPointClick={handleClick}
/>

// ❌ WRONG - Manual DOM manipulation
const globe = Globe()(containerRef.current);
globe.pointsData(points);
```

### 4. Client-Only Rendering
```tsx
// ✅ CORRECT - dynamic import with ssr: false
const Globe = dynamic(() => import('react-globe.gl'), { ssr: false });

// ❌ WRONG - Server rendering globe
import Globe from 'react-globe.gl';
```

### 5. No Manual DOM Cleanup
```tsx
// ❌ BANNED - Causes removeChild error
document.removeChild(canvas);
containerRef.current.innerHTML = '';
```

**Correct approach**: React handles cleanup automatically when component unmounts.

### 6. Safe Ref Methods Only
```tsx
// ✅ CORRECT - Safe public API
globeRef.current?.controls()?.autoRotate = true;
globeRef.current?.pointOfView({ lat, lng, altitude }, 1000);

// ❌ WRONG - Imperative internal state
globeRef.current?._camera.position.set(...);
```

### 7. Auto-Rotate Off by Default
```tsx
// ✅ Default
controls.autoRotate = false;

// Toggle should be explicit user action
```

### 8. Keep ErrorBoundary
The globe is wrapped in `<ErrorBoundary>` which prevents app crash if globe fails.

```tsx
<ErrorBoundary>
  <GlobeView ... />
</ErrorBoundary>
```

### 9. Provide Fallback UI
If globe fails to load, show fallback:
```tsx
function GlobeFallback() {
  return (
    <div>
      <p>3D globe unavailable</p>
      <p>Atlas data still available via routes</p>
    </div>
  );
}
```

### 10. Run Check Before Build
```bash
npm run check:globe  # Must pass before deployment
npm run build
```

---

## Banned Patterns (Enforced by check:globe)

These will cause build to fail:

```javascript
// ❌ Import globe.gl directly
import Globe from 'globe.gl';
from 'globe.gl';
import('globe.gl');

// ❌ Manual DOM manipulation
removeChild(element);
appendChild(element);
innerHTML = '';

// ❌ Imperative construction
Globe()(containerRef.current);
GlobeGL()(containerRef.current);
```

---

## How It Works

### Architecture
```
GlobeView.tsx (React component)
  ↓
react-globe.gl (JSX component)
  ↓
globe.gl (internal, React-wrapped)
  ↓
Three.js/WebGL (hidden from us)
```

**React controls the lifecycle.** Globe is a prop-driven component, not a manual DOM element.

### Data Flow
```
props (nodes, selectedId, activeLayers)
  ↓
useMemo (memoized points)
  ↓
<Globe pointsData={points} ... /> (React renders)
  ↓
globe.gl handles 3D rendering internally
```

No imperative setup needed.

---

## Testing

### Before Deploying
```bash
npm run check:globe
# ✅ Should pass

npm run build
# ✅ Should pass

npm run dev
# http://localhost:3000
# ✓ Click nodes
# ✓ Drag globe
# ✓ Mobile viewport
```

### What to Check
- [ ] Globe loads without console errors
- [ ] Click node → Intelligence Panel opens
- [ ] Drag/zoom works
- [ ] Layer toggles filter nodes
- [ ] No "removeChild" error in console
- [ ] Mobile responsive
- [ ] Hard refresh works (F5, Ctrl+Shift+R)

---

## If You Break This

If you accidentally reintroduce `globe.gl`:

1. **Build will fail**:
   ```
   ❌ BANNED PATTERN in components/atlas/GlobeView.tsx:84
   Pattern: /from 'globe.gl'/
   ```

2. **Fix it**:
   ```bash
   # Remove direct globe.gl import
   # Use react-globe.gl component instead
   # Run: npm run check:globe
   ```

3. **If pattern slips through check**:
   - Runtime error: `removeChild` or canvas mount issues
   - Fix: Rewrite to React component approach
   - See GlobeView.tsx for correct pattern

---

## References

- **react-globe.gl**: https://www.npmjs.com/package/react-globe.gl
- **globe.gl**: https://www.npmjs.com/package/globe.gl (use via react-globe.gl)
- **Three.js**: https://threejs.org/ (don't access directly)

---

## History

- **v2.4 Initial**: Used imperative `globe.gl` → runtime `removeChild` crash
- **v2.4 Patch 1**: Rewrote to `react-globe.gl` component → fixed
- **Guardrail**: Added `npm run check:globe` to prevent regression

---

**REMEMBER**: React owns the DOM. Globe is a component, not a manual object. 🎯
