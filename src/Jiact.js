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

function createDom(fiber) {
  // Todo: create dom nodes

  // node 만들기 text라면 textnode로 아니라면 일반 node
  const dom =
    fiber.type === 'TEXT_ELEMENT'
      ? document.createTextNode('')
      : document.createElement(fiber.type);

  // props 안에는 key-value 쌍들이 있는데 이안에 children은 따로 관리
  const isProperty = (key) => key !== 'children';

  // children key를 제외한 props를 node안에 넣어주기
  Object.keys(fiber.props)
    .filter(isProperty)
    .forEach((name) => (dom[name] = fiber.props[name]));

  return dom;
}

function render(element, container) {
  nextUnitOfWork = {
    dom: container,
    props: {
      children: [element],
    },
  };
}

let nextUnitOfWork = null;

function workLoop(deadline) {
  // 브라우저 양보 플래그
  let shouldYield = false;

  // 작은 단위의 태스크를 수행
  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performNextUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }

  // 태스크들이 모두 끝나거나 양보할 시간이 되었으면 workLoop를 콜백으로 넘기며 스레드를 양보함.
  requestIdleCallback(workLoop);
}

/**
 * 현재 react는 requestIdleCallback이 아니라 MessageChannel을 이용한 자체 scheduler 패키지를 이용함.
 * requestIdleCallback은 브라우저 상의 어떤 작업이 우선순위가 높은지 모름
 * 그래서 브라우저가 한가해질 때 까지 자바스크립트 엔진에게 스레드 양보를 안함.
 * 리액트 입장에서는 덜 중요한 작업이면 스레드를 넘겨 받아 작업을 진행하면 좋겠는데 그게 불가능했음.
 * 보통 1프레임 단위로 시간 관리를 하는데 이는 60fps 기준으로 16.6ms에 해당함
 * 브라우저가 16초 써버리고 0.6ms 남으면 자바스크립트 엔진 기준으로 작업을 못하고 스레드 양보 할 수도 있었다.
 * 그래서 리액트 팀은 MessageChannel을 이용해 자체 scheduler 패키지 개발 PQ로 우선순위 관리하며 사용.
 */
requestIdleCallback(workLoop);

function performNextUnitOfWork(fiber) {
  // Todo: 작은 뭉치의 작업

  if (!fiber.dom) {
    fiber.dom = createDom(fiber);
  }

  if (fiber.parent) {
    fiber.parent.dom.appendChild(fiber.dom);
  }

  const elements = fiber.props.children;
  let prevSibling = null;
  let index = 0;

  // 자식 노드들 이어주기
  while (index < elements.length) {
    const element = elements[index];

    const newFiber = {
      type: element.type,
      props: element.props,
      parent: fiber,
      dom: null,
    };

    if (index === 0) {
      fiber.child = newFiber;
    } else {
      prevSibling.sibling = newFiber;
    }

    prevSibling = newFiber;
    index++;
  }

  // nextUnitOfWork 선정하기

  // 1. 자식이 있으면 자식먼저
  if (fiber.child) {
    return fiber.child;
  }

  // 2. 형제가 있으면 형제 먼저
  // 3. 형제가 없다면 부모로 거슬러 올라가고 root 도달 시 work 종료
  let nextFiber = fiber;

  while (nextFiber) {
    if (nextFiber.sibling) {
      return nextFiber.sibling;
    }
    nextFiber = nextFiber.parent;
  }
}

const Jiact = {
  createElement,
  render,
};

export default Jiact;
