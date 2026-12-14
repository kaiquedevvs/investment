// Limit keyboard and assistive-technology access to the visible public layer.
(() => {
  const owned = new Set();
  function refresh() {
    const layer = document.querySelector('#legal.show') || document.querySelector('#ob') || document.querySelector('#auth');
    for (const node of document.body.children) {
      if (['SCRIPT','LINK','STYLE','NOSCRIPT'].includes(node.tagName)) continue;
      if (layer && node !== layer) {
        if (!node.inert || node.matches('.app')) owned.add(node);
        node.inert = true;
      } else if (owned.delete(node) || node.matches('.app')) {
        node.inert = false;
      }
    }
  }
  new MutationObserver(refresh).observe(document.body,{childList:true});
  const legal = document.querySelector('#legal');
  if (legal) new MutationObserver(refresh).observe(legal,{attributes:true,attributeFilter:['class']});
  refresh();
})();
