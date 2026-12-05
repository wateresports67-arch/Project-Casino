# Project Casino — Player movement and camera

## Keyboard and mouse

- `W`, `A`, `S`, `D` **or** the arrow keys move Joe.
- Hold `Shift` to sprint.
- Press `Space` to jump.
- Move the mouse while the game has pointer lock to orbit the chase camera around Joe. Click **Explore Solo** or **Resume** to lock the cursor to the center; press `Esc` to release it and pause.
- Use the mouse wheel to move the third-person camera closer or farther away.
- Press `V` to switch between third-person and first-person views.

## Movement feel

Movement is camera-relative. Forward follows the camera's horizontal facing direction, and left/right are calculated from that same direction. Acceleration and release use damped velocity, rather than instantly setting the character's position. Joe's body rotates toward his actual velocity so the torso follows the character's momentum.

## Camera collision

Three parallel camera probes are cast from around Joe's shoulder target toward the desired camera position. The nearest obstruction shortens the camera distance. When an obstruction gets closer, the camera moves inward immediately; it eases outward again after the path is clear.

## NPC interactions

- Walk within about four metres of a dealer or guest to see the interaction prompt.
- Press **E** to hear a contextual NPC voice line.
- Dialogue appears as a subtitle; supported Windows speech voices read it aloud. Voice and subtitle preferences are controlled in Settings.


## Pause menu
- Press Escape to open the full-screen Project Casino pause menu.
- Use the MAP, BRIEF, STATS, ONLINE, SETTINGS, and GAME tabs.
- Left/Right Arrow changes pause sections; Escape resumes.
- The resort map marker follows the current player position.
