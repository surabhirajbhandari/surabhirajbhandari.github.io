// Photos and loose stickers can be picked up and moved with a mouse, and put back with one button.
{
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tidy = document.querySelector('.tidy'), pieces = []; let top = 5;
    document.querySelectorAll('.scrap, .loose').forEach(piece => {
      let x = 0, y = 0, start = null; const lie = () => { piece.style.translate = x || y ? `${x}px ${y}px` : ''; };
      piece.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); start = [e.clientX - x, e.clientY - y]; piece.setPointerCapture(e.pointerId); piece.classList.remove('back'); piece.classList.add('held'); piece.style.zIndex = ++top; });
      piece.addEventListener('pointermove', e => { if (!start) return; x = e.clientX - start[0]; y = e.clientY - start[1]; lie(); tidy.hidden = false; });
      ['pointerup', 'pointercancel'].forEach(t => piece.addEventListener(t, () => { start = null; piece.classList.remove('held'); }));
      pieces.push(() => { x = y = 0; piece.style.zIndex = ''; piece.classList.add('back'); lie(); });
    });
    tidy.addEventListener('click', () => { pieces.forEach(home => home()); tidy.hidden = true; });
  }
}
