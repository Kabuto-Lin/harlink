import { Tree } from 'primereact/tree';
import { classNames } from 'primereact/utils';
import { Button } from 'primereact/button';
import { useRef, useState } from 'react';

const AsideTree = ({ value, filter, filterPlaceholder }) => {
  const [filterValue, setFilterValue] = useState('');
  const filterInputRef = useRef();

  const nodeTemplate = (node, options) => {
    let label = <b>{node.label}</b>;
    if (node.url) {
      label = (
        <a href={node.url} className="font-bold hover:text-white" rel="noopener noreferrer">
          {node.label}
        </a>
      );
    }
    const marginLeft = node.key.split('-').length * 20;
    const style = { marginLeft: `${marginLeft}px` };
    return (
      <span className={classNames(options.className, '-translate-x-6')} style={style}>
        {label}
      </span>
    );
  };
  const filterTemplate = (options) => {
    let { filterOptions } = options;

    return (
      <div className="flex flex-row gap-2">
        <input
          value={filterValue}
          ref={filterInputRef}
          placeholder={filterPlaceholder}
          onChange={(e) => myFilterFunction(e, filterOptions)}
          className="px-2 py-1 flex-grow rounded border-solid border-2 border-transparent focus:outline-none focus:border-blue-400"
        />
        <Button
          label="清空"
          className="px-2 py-1 bg-blue-400"
          onClick={() => myResetFunction(filterOptions)}
        />
      </div>
    );
  };
  const myResetFunction = (options) => {
    setFilterValue('');
    options.reset();
    filterInputRef && filterInputRef.current.focus();
  };

  const myFilterFunction = (event, options) => {
    let _filterValue = event.target.value;
    setFilterValue(_filterValue);
    options.filter(event);
  };
  const togglerTemplate = (node, options) => {
    if (!node) {
      return;
    }

    const expanded = options.expanded;
    const iconClassName = classNames('p-tree-toggler-icon pi pi-fw', {
      'pi-caret-right': !expanded,
      'pi-caret-down': expanded,
    });

    return (
      <button
        type="button"
        className="p-tree-toggler p-link"
        tabIndex={-1}
        onClick={options.onClick}
      >
        <span className={iconClassName} aria-hidden="true"></span>
      </button>
    );
  };
  return (
    <Tree
      value={value}
      filter={filter}
      filterMode="lenient"
      filterTemplate={filterTemplate}
      nodeTemplate={nodeTemplate}
      togglerTemplate={togglerTemplate}
      className=" h-full md:w-30rem bg-blue-200"
    />
  );
};
export default AsideTree;
