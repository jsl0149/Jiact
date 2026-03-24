function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...props,
      children: children.map((child) =>
        typeof child === 'object' ? child : createTextElement(child),
      ),
    },
  };
}

function createTextElement(text) {
  return {
    type: 'TEXT_ELEMENT',
    props: {
      nodeValue: text,
      children: [],
    },
  };
}

function render(element, container) {
  // Todo: create dom nodes

  // node 만들기 text라면 textnode로 아니라면 일반 node
  const dom =
    element.type === 'TEXT_ELEMENT'
      ? document.createTextNode('')
      : document.createElement(element.type);

  // props 안에는 key-value 쌍들이 있는데 이안에 children은 따로 관리
  const isProperty = (key) => key !== 'children';

  // children key를 제외한 props를 node안에 넣어주기
  Object.keys(element.props)
    .filter(isProperty)
    .forEach((name) => (dom[name] = element.props[name]));

  // children props들은 재귀를 이용해 node를 만들고 주입하기
  element.props.children.forEach((child) => render(child, dom));

  container.appendChild(dom);
}

const Jiact = {
  createElement,
  render,
};

export default Jiact;
