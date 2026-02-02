import { useState } from 'react';

const TreeNode = ({ node }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };
  return (
    <div>
      <div className="mb-1">
        <span className=" cursor-pointer" onClick={toggleExpanded}>
          {node.children && (isExpanded ? '[-]' : '[+]')}
        </span>
        <a className="no-underline" href={node.url} rel="noopener noreferrer">
          {node.label}
        </a>
      </div>
      {isExpanded && node.children && (
        <div style={{ marginLeft: '20px' }}>
          {node.children.map((child) => (
            <TreeNode key={child.key} node={child} />
          ))}
        </div>
      )}
    </div>
  );
};

const SideTree = ({ value }) => {
  return (
    <div>
      {value.map((node) => (
        <TreeNode key={node.key} node={node} />
      ))}
    </div>
  );
};
export default SideTree;
