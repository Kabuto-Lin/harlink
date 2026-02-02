import { useState, Children, createContext, Fragment, memo, useMemo } from 'react';

const TabContext = createContext();

const TabContent = memo(({ children, className }) => {
  return <div className={`min-h-[300px] ${className}`}>{children}</div>;
});

const Tab = ({ children, className, activeIndex, setActiveIndex }) => {
  // const [activeIndex, setActiveIndex] = useState(0);

  // 處理條件渲染，攤平子元素
  const flattenedChildren = useMemo(() => {
    const flattened = [];
    Children.forEach(children, (child) => {
      if (child && child.type === Fragment) {
        Children.forEach(child.props.children, (grandChild) => {
          if (grandChild) flattened.push(grandChild);
        });
      } else if (child) {
        flattened.push(child);
      }
    });
    return flattened;
  }, [children]);

  return (
    <>
      <div className={`tab-header flex gap-2 -mb-1 ${className}`}>
        {flattenedChildren.map((child, index) => (
          <button
            key={index}
            className={`px-4 py-2 rounded-t-md text-black border-b-0  ${
              index === activeIndex
                ? 'bg-secondary'
                : 'border border-tertiary bg-tertiary hover:bg-secondary'
            }`}
            onClick={() => setActiveIndex(index)}
          >
            {child.props.title}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2 bg-secondary relative p-4 ">
        {flattenedChildren.map((child, index) => (
          <TabContext.Provider value={index === activeIndex} key={index}>
            <div className={index === activeIndex ? `block` : 'hidden'}>{child}</div>
          </TabContext.Provider>
        ))}
      </div>
    </>
  );
};

export { Tab, TabContent, TabContext };
TabContent.displayName = 'TabContent';
