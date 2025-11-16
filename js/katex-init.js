// js/katex-init.js
function renderAllMath(container=document){
  if(typeof renderMathInElement !== 'function'){
    console.warn('KaTeX auto-render no está disponible. Asegúrate de incluir katex.min.js y auto-render.');
    return;
  }
  try{
    renderMathInElement(container, {
      delimiters: [
        {left: "$$", right: "$$", display: true},
        {left: "$", right: "$", display: false},
        {left: "\\(", right: "\\)", display: false},
        {left: "\\[", right: "\\]", display: true}
      ],
      throwOnError: false
    });
  }catch(e){
    console.error('Error renderizando LaTeX:', e);
  }
}

function renderLatexIn(node){ renderAllMath(node); }

window.addEventListener('load', function(){
  // intenta renderizar contenido ya presente
  renderAllMath();
});
