/* tells the page around it how tall the graph is */
{ const name = document.currentScript.dataset.graph, say = () => parent.postMessage({ graph: name, high: Math.ceil(document.body.getBoundingClientRect().height) }, "*");
  new ResizeObserver(say).observe(document.body); addEventListener("load", say); }