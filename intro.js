'use strict';
/* Οθόνη έναρξης, όπως στο πρόγραμμα: το σχέδιο αποκαλύπτεται σαν να τυπώνεται, η πορτοκαλί γραμμή προχωρά μαζί.
   Την ανοίγει η κλάση me-intro στο <html> (σενάριο στο <head>). Κλείνει μόνη της ή με την πρώτη κύλιση, αφή ή πλήκτρο. */
{
  const R = document.documentElement, b = document.getElementById('intro'), DIARKEIA = 3500, GEG = ['wheel', 'touchmove', 'pointerdown', 'keydown'];
  let t = 0, eklise = false;
  const kleise = () => {
    if (eklise) return; eklise = true; clearTimeout(t); for (const g of GEG) removeEventListener(g, kleise);
    b.classList.add('fevgei'); setTimeout(() => { R.classList.remove('me-intro'); b.remove(); }, 750);
  };
  if (!R.classList.contains('me-intro')) b.remove();
  else {
    for (const g of GEG) addEventListener(g, kleise, { passive: true });
    t = setTimeout(kleise, 2500);   // εικόνα που αργεί δεν κρατά τον επισκέπτη
    b.querySelector('img').decode().then(() => { if (eklise) return; clearTimeout(t); b.classList.add('paizei'); t = setTimeout(kleise, scrollY > innerHeight ? 0 : DIARKEIA); }, kleise);
  }
}
