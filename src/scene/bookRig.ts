/**
 * Shared book progress, written each frame by the 3D book and read by the camera.
 * Keeping camera and book on one value means they can never drift apart:
 * p = 0 is the shelf view, p = 1 is the reading view.
 */
export const bookRig = { p: 0 };
