document.querySelectorAll('.compare').forEach(container=>{
  const range=container.querySelector('input');
  const update=()=>container.style.setProperty('--position',range.value+'%');
  range.addEventListener('input',update);
  range.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'&&event.buttons===0)return;
    const rect=range.getBoundingClientRect();
    range.value=Math.round(Math.max(0,Math.min(100,(event.clientX-rect.left)/rect.width*100)));
    update();
  });
  update();
});
const dialog=document.getElementById('figure-dialog');
document.querySelectorAll('[data-image]').forEach(button=>button.addEventListener('click',()=>{
  const enlarged=document.getElementById('enlarged-figure');
  enlarged.src=button.dataset.image;
  enlarged.alt=button.querySelector('img').alt;
  dialog.showModal();
}));
document.getElementById('close-figure').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
});
document.getElementById('copy-bibtex').addEventListener('click',async()=>{
  const status=document.getElementById('copy-status');
  try{
    await navigator.clipboard.writeText(document.getElementById('bibtex-content').textContent);
    status.textContent='BibTeX copied.';
  }catch{
    const selection=window.getSelection();
    const range=document.createRange();
    range.selectNodeContents(document.getElementById('bibtex-content'));
    selection.removeAllRanges();selection.addRange(range);
    status.textContent='BibTeX selected. Use your browser’s Copy command.';
  }
});
