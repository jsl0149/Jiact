import Jiact from './Jiact.js';

const element = (
  <div id="foo">
    <a>bar</a>
    <b />
  </div>
);

const container = document.getElementById('root');

Jiact.render(element, container);
