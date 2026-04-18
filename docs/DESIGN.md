# Design System Documentation: High-End Gaming Editorial

## 1. Overview & Creative North Star
**Creative North Star: "The Kinetic Nebula"**
This design system moves away from the rigid, "boxed-in" layout of traditional gaming portals. Instead, it treats the interface as a deep, immersive space where content floats within a pressurized, atmospheric environment. By leveraging intentional asymmetry, high-contrast typography, and light-driven depth, we create an experience that feels like a premium digital publication rather than a standard utility.

We achieve this "Editorial" feel by:
*   **Breathing Room:** Using aggressive whitespace to let hero assets shine.
*   **Layered Atmosphere:** Replacing harsh borders with tonal shifts and glassmorphism.
*   **Typographic Authority:** Using the scale of `Inter` to create a clear visual narrative, moving from massive "Display" statements to microscopic "Label" details.

---

## 2. Colors
Our palette is rooted in a deep, void-like foundation, punctuated by high-energy accents that mimic the bioluminescence of high-end gaming hardware.

### The "No-Line" Rule
**Explicit Instruction:** Do not use 1px solid borders to section off content.
In this system, boundaries are defined by light and tone. To separate a sidebar from a main feed, transition from `surface` (#060e20) to `surface_container_low` (#091328). This creates a sophisticated, seamless transition that feels "carved" rather than "drawn."

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-transparent materials.
*   **Base:** `background` (#060e20)
*   **Secondary Sections:** `surface_container_low` (#091328)
*   **Interactive Cards:** `surface_container_high` (#141f38)
*   **Floating Modals:** `surface_container_highest` (#192540)

### The "Glass & Gradient" Rule
Standard flat colors feel static. To inject "soul," use subtle linear gradients for primary actions. Transition from `primary` (#a3a6ff) to `primary_dim` (#6063ee) at a 135-degree angle. For floating cards, apply a `backdrop-filter: blur(20px)` combined with a 40% opacity fill of `surface_variant` to achieve a frosted glass effect that allows background colors to bleed through.

---

## 3. Typography
We use **Inter** across the entire system. Its versatility allows us to play with extreme scales, which is the hallmark of high-end design.

*   **Display (lg/md/sm):** Reserved for hero headlines and game titles. Use `3.5rem` for `display-lg` with a `-0.02em` letter spacing to feel tight and authoritative.
*   **Headline & Title:** Used for section headers. These should always be bold to contrast against the ethereal glass elements.
*   **Body (lg/md/sm):** Our workhorse. Ensure `body-md` (0.875rem) has a line-height of at least 1.5 to maintain readability against the dark background.
*   **Labels:** Use for metadata (e.g., "Online Players," "Version"). `label-sm` (0.6875rem) should be uppercase with slightly increased letter spacing (+0.05em) for a "technical" look.

---

## 4. Elevation & Depth
We convey importance through **Tonal Layering**, not structural lines.

*   **The Layering Principle:** Place a `surface_container_lowest` card on a `surface_container_low` background. The slight darkening creates a "recessed" look, while placing a `surface_bright` element creates a "raised" look.
*   **Ambient Shadows:** For floating elements, use extra-diffused shadows. 
    *   *Shadow Property:* `box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);`
    *   The shadow should never be pure black; it should feel like a deep, desaturated version of the background.
*   **The "Ghost Border":** If a container requires more definition, use a `0.5px` stroke of `outline_variant` (#40485d) at **15% opacity**. It should be felt, not seen.
*   **High-Contrast Glows:** Buttons and active states should use a "Drop Glow." Apply a small blur of the button's own color (e.g., `primary`) behind the element to simulate a neon light reflecting off the glass surface.

---

## 5. Components

### Buttons
*   **Primary:** High-contrast `primary` (#a3a6ff) fill with `on_primary` (#0f00a4) text. Radius: `full` (9999px). Add a subtle glow on hover.
*   **Secondary:** `surface_container_high` background with a `primary` ghost border (20% opacity). 
*   **Tertiary:** Text-only using `tertiary` (#9bffce) color, bold, with `label-md` scaling.

### Cards & Lists
*   **The Zero-Divider Rule:** Never use horizontal lines to separate list items. Use 16px or 24px of vertical padding and a subtle `surface_container_low` background on hover.
*   **Cards:** Use `xl` (3rem) or `lg` (2rem) rounded corners. The large radius suggests a modern, friendly, yet premium tech aesthetic.

### Chips & Tags
*   **Interactive Chips:** Use `secondary_container` with `on_secondary_container` text. 
*   **Status Tags:** Small, pill-shaped, using `tertiary` (#9bffce) for "Live" or "Success" states.

### Input Fields
*   **State:** Background should be `surface_container_lowest` (#000000). 
*   **Focus:** Transition the "Ghost Border" from 15% opacity to 100% `primary` (#a3a6ff). Do not use a thick focus ring; keep it surgical and thin.

---

## 6. Do's and Don'ts

### Do:
*   **Do** use intentional asymmetry. A hero game image can break the grid and bleed off the edge of the screen.
*   **Do** use `primary_fixed_dim` for subtle text that still needs to carry the brand's violet/indigo hue.
*   **Do** prioritize the mobile experience by ensuring all touch targets use the `full` or `xl` corner radius for comfort.

### Don't:
*   **Don't** use pure white (#FFFFFF) for body text. Use `on_surface_variant` (#a3aac4) to reduce eye strain in dark mode.
*   **Don't** use standard 4px or 8px "web-standard" border radii. It makes the system look like a generic template. Stick to the `lg` (2rem) and `xl` (3rem) scale.
*   **Don't** clutter the screen. If a piece of information isn't vital to the "Gaming Portal" experience, hide it behind a hover state or move it to a sub-page.