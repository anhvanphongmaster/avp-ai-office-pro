# AVP OFFICE PRO — Architectural Reference Blueprint v1.0

Status: Step 1 — reference analysis and layout lock.
Reference image: 1672 × 752 px; aspect ratio 2.223:1.
Target: reproduce the composition as real Three.js geometry, not a flat image or generic placeholder blocks.

## 1. Reference reading and visual hierarchy

The reference is a wide, front-facing architectural cutaway / elevated isometric view of a single modern office building at dusk/night. It is not a conventional top-down floor plan: the viewer sees the work floor and the glazed front elevation simultaneously.

Primary hierarchy:
1. One continuous building silhouette with a broad, low horizontal profile.
2. Three architectural masses: left work wing, central lobby/spine, right work wing.
3. Two office identity plaques at the rear roofline.
4. Three readable work zones in each wing.
5. Central brand wall, lounge and circular tree planter.
6. Glazed lower/front facade, central entrance, canopy, steps and planted forecourt.
7. Warm architectural lighting and dark garden background.

## 2. Normalized image measurements

Coordinates are visual estimates from the supplied 1672 × 752 reference, not survey-grade measurements. They lock proportions for the first reconstruction pass.

| Element | Approx. image bounds (x1,y1)-(x2,y2) | Normalized center |
|---|---:|---:|
| Whole building silhouette | (42,55)-(1630,752) | (50%,54%) |
| Left work wing | (100,105)-(635,550) | (22%,44%) |
| Central lobby / spine | (625,80)-(1040,555) | (50%,42%) |
| Right work wing | (1030,105)-(1575,550) | (78%,44%) |
| Left office title plaque | (222,16)-(624,108) | (25%,8%) |
| Right office title plaque | (1092,16)-(1460,108) | (76%,8%) |
| Central brand feature wall | (660,88)-(1000,305) | (50%,26%) |
| Circular tree planter | (755,418)-(925,482) | (50%,60%) |
| Front glass facade | (100,555)-(1575,705) | (50%,84%) |
| Main entrance / canopy | (620,535)-(1040,712) | (50%,83%) |
| Front steps / forecourt | (570,690)-(1095,752) | (50%,96%) |

### Horizontal composition
- Left wing: approximately 34% of visible building width.
- Central spine/lobby: approximately 25%.
- Right wing: approximately 34%.
- Centerline is a strong visual axis: brand wall, circular planter, entrance canopy and front doors must align.

### Vertical composition
- Rear roof edge and office title plaques occupy the upper 14%.
- Working floor and workstation zones occupy approximately 17–72%.
- Front fascia and glazed lower facade occupy approximately 73–93%.
- Entrance steps and forecourt occupy the bottom 7–10%.

## 3. Shared Three.js coordinate system

Do not position each room independently by eye.
- X: left (-) to right (+).
- Y: vertical; finished upper floor is Y = 0.
- Z: rear (-) to front (+).
- Main building width: 40.2 units; nominal X range [-20.1, +20.1].
- Interior depth: 21.9 units; nominal Z range [-10.9, +11.0].
- Central lobby/spine width: 8.4 units; X range [-4.2, +4.2].
- Left wing nominal X range: [-18.8, -4.2].
- Right wing nominal X range: [+4.2, +18.8].
- Keep one shared origin at the circular planter / main building axis.

Normalized mapping:
- X = (u - 0.5) × 40.2, where u ranges from 0 at the left to 1 at the right.
- Z = (v - 0.5) × 21.9, where v ranges from 0 at the rear to 1 at the front.
- Entrance steps and forecourt may extend beyond the interior footprint.

## 4. Locked room layout — six visible work zones

The reference visibly presents three stacked work zones in each wing, not four quadrant rooms. Rebuild to this visual organization.

| Position | Office 1 — left wing | Office 2 — right wing |
|---|---|---|
| Rear row (Z ≈ -7.2) | Ý TƯỞNG / CREATIVE PLANNING | QUẢN TRỊ WEBSITE |
| Middle row (Z ≈ 0) | NỘI DUNG / CONTENT | KÊNH LIÊN HỆ / OMNICHANNEL |
| Front row (Z ≈ +7.2) | SẢN XUẤT VIDEO / VIDEO STUDIO | CHĂM SÓC KHÁCH HÀNG |

Room-zone guide:
- Each wing has about 14.2 units of usable width.
- Each of the three visible bays occupies about 6.8–7.0 units of depth.
- Internal glazed partitions define rooms without visually closing the entire wing.
- Preserve open sight lines from the master camera to every work zone.
- Publishing remains a workflow/function inside Creative Studio (primarily Content + Publishing workstation), not a separate fourth visible bay. It may become a selectable sub-area later without changing the six-zone silhouette.

## 5. Central lobby — mandatory alignment

From rear to front along the center axis:
1. Rear walnut feature wall / illuminated AVP brand sign.
2. Lounge seating: two armchairs and a low round table.
3. Open central circulation path.
4. Circular planter with one medium-height ornamental tree and a warm floor-level LED ring.
5. Main front entrance canopy aligned to the same centerline.
6. Double glass entrance doors and a broad three-step approach.

The central tree is a deliberate focal point. Keep it low enough not to hide the brand wall or work zones. Do not add a second tall tree or decorative branch sculpture in the central circulation path.

## 6. Architecture detail specification

### Main shell
- Broad, low rectangular footprint with clipped/chamfered outer corners matching the angled front-side returns.
- Thick dark graphite perimeter fascia with a lighter stone/concrete top cap.
- Flat roof perimeter/parapet with clear thickness; avoid thin floating outlines.
- Central warm-walnut feature wall with vertical slat rhythm and illuminated logo panel.

### Glazing and doors
- Full-height front glazing in repeated bays.
- Dark slim mullions with consistent spacing and matching frame thickness.
- Side and rear glazing use the same mullion family.
- Main entry: two glass leaves, visible center seam, vertical pull handles, top transom, side frame and canopy.
- Internal glass partitions use thinner frames than the external facade.
- Glass must remain transparent enough to see workstations; avoid opaque blue panels or excessive reflections.

### Lighting
- Continuous warm LED strip along selected roof/fascia edges.
- Warm vertical light bars at outer facade returns.
- Concealed warm strip beneath the entrance canopy.
- Small forecourt bollard lights, evenly spaced.
- Interior warm ceiling/task lighting, not large glowing spheres.
- Emissive surfaces provide visible glow; use a limited number of real lights to control GPU cost.

### Furniture and equipment
- Workstations placed in deliberate rows, parallel to the rear/front facade.
- Desks: consistent light warm-wood tops, slim dark supports, controlled rounded edges.
- Chairs: dark ergonomic office chairs, one per visible workstation.
- Monitors: black bezels, landscape aspect ratio, restrained blue UI detail.
- Idea zone: planning board / idea screen plus desk monitors.
- Content zone: writing/editing desk and multiple monitors.
- Video zone: green-screen wall at outer-left side, camera on tripod, key light/softbox and editing workstation.
- Website zone: dual workstations and website dashboard screens.
- Contact zone: Gmail, Zalo, Facebook and TikTok identities above the desk; avoid oversized floating app logos.
- Customer care zone: multiple workstations with support/CRM screens.
- Shelves and plants frame room edges; they must not block desk access or sight lines.

## 7. Typography and signage

- Office title plaques sit above the rear edge of each wing, not randomly floating inside the scene.
- Plaques: dark charcoal face, thin warm-metal outline, softly rounded corners and subtle shadow.
- Left plaque: clapperboard/video icon; title VĂN PHÒNG 1 / CREATIVE STUDIO; subtitle Sáng tạo • Sản xuất • Xuất bản.
- Right plaque: layered operations icon; title VĂN PHÒNG 2 / OPERATIONS CENTER; subtitle Vận hành • Quản trị • Hỗ trợ.
- Room labels use compact dark plaques with thin warm outline, clear pictogram, uppercase title and consistent padding.
- Text must be readable and aligned; do not use distorted pseudo-text baked into arbitrary textures.
- AVP logo belongs on the central walnut feature wall. Avoid duplicate oversized logos on every surface.

## 8. Camera and composition lock

- Primary view: front-biased elevated isometric / architectural cutaway, not steep top-down.
- Building centered and filling most of canvas width.
- Camera target aligns with central planter / building centerline.
- Initial camera shows both wings, central lobby, front facade and entrance steps simultaneously.
- Elevation must reveal desks and monitors while retaining the front glass elevation.
- Room focus may zoom into a selected room; returning to overview restores the exact master composition.
- Do not rotate the building or alter top-level composition to compensate for local modeling errors.

## 9. Implementation sequence after this blueprint

1. Lock master dimensions and centerline.
2. Rebuild shell and chamfered perimeter.
3. Build front facade, glass bays, mullions, doors, canopy and steps.
4. Build central lobby and brand wall.
5. Build the six work bays and internal partitions.
6. Place each desk, chair, monitor, shelf, plant and production device using a coordinate schedule.
7. Apply material families, emissive strips, practical lights and readable signage.
8. Tune master camera, room focus, LOD, instancing, adaptive DPR and FPS.

## 10. Current implementation gap — Step 2 must address this

The existing main.js already has a 40.2 × 25.5 foundation and a center spine, but its current rooms array defines eight rooms in a 2 × 2 grid (four per wing). The reference image has six visually dominant zones (three per wing). Step 2 must replace the room grid and partition rhythm to match this blueprint.

The current perimeter geometry, lobby and furniture are useful source components, but they must be re-aligned to this master plan rather than expanded by adding more arbitrary blocks.

## 11. Step 1 acceptance checklist

- [x] Reference aspect ratio recorded.
- [x] Building visual hierarchy and normalized bounds recorded.
- [x] Shared coordinate system defined.
- [x] Six visible work zones identified.
- [x] Central lobby alignment locked.
- [x] Facade, glazing, doors, lighting, furniture and signage requirements documented.
- [x] Existing implementation mismatch identified.
- [ ] User review of this blueprint before Step 2 changes 3D geometry.
