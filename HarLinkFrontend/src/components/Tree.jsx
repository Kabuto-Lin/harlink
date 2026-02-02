import { useEffect, useId, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleUp,
  faAngleDown,
  faXmark,
  faMagnifyingGlass,
  faFolder,
  faGear,
  faPlantWilt,
  faBug,
  faLeaf,
  faFileLines,
  faMicrochip,
  faWrench,
  faCircleArrowRight,
  faMap,
} from '@fortawesome/free-solid-svg-icons';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { setPage } from '../store';
//避免不同元件互相拖拉拿來判斷是否同元件
var Current_Drag_Tree_ID;

// tree 背景顏色
const treeBgColor = 'bg-[#f5f5f5]';
// 可拖拉目標顏色
const dragEnterColor = '#d3e8ed';
// 節點hover 字體顏色
const nodeHoverTextColor = '#1E88A8';
// 節點hover 背景顏色
const nodeHoverBgColor = 'bg-[#A5DEE4]';
//可拖區域樣式
const nodeDraggableClass =
  'cursor-grab hover:border-2 hover:border-sky-300 hover:border-solid hover:rounded-md';

//拖放類別 內部程式使用
const dropType = Object.freeze({
  node: '1', //放入children
  nodeBeside: '2', //插入node旁
});
//資料夾icon
const Folder = <FontAwesomeIcon icon={faFolder} className="text-yellow-400" />;
// 節點icon
const node = <FontAwesomeIcon icon={faCircleArrowRight} className="text-[#8786c0]" />;
/**
 *
 * @param {*} data    樹狀資料
 * @param {*} setValue
 * @param {*} draggable 是否拖拉
 * @param {*} filterable  是否有查詢功能
 * @returns
 */
const Tree = ({
  value,
  setValue,
  onChange,
  draggable = false,
  filterable = false,
  filterPlaceholder,
  folderIcon = Folder,
  nodeIcon = node,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  // const filterData = searchTreeNode(value, searchTerm);
  const [filterData, setFilterData] = useState([]);
  const dispatch = useDispatch();
  const treeid = useId();

  useEffect(() => {
    if (!searchTerm) {
      setFilterData([]);
      return;
    }
    let filterCondition = (node) =>
      node.label?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      node.url?.toLowerCase().includes(searchTerm.toLowerCase());
    let filteredNodes = collectLeafNodes(value, filterCondition);
    setFilterData([...filteredNodes]);
  }, [searchTerm, value]);

  const collectLeafNodes = (nodes, filterCondition) => {
    let leafNodes = [];

    const traverse = (node) => {
      if (!node.children || node.children.length === 0) {
        if (filterCondition(node)) {
          leafNodes.push(node);
        }
      } else {
        node.children.forEach(traverse);
      }
    };

    nodes.forEach(traverse);
    return leafNodes;
  };

  const handleChangePage = (page) => {
    console.log('Target page', page);
    dispatch(setPage(page));
  };

  const handleChange = (e) => {
    setSearchTerm(e.target.value);
  };

  /**
   * 選項點擊事件
   * @param {object} node
   */
  const handleOnclick = (node) => {
    if (node.func) {
      node.func();
    }
  };

  /**
   * DragStart事件 設定dataTransfer
   * @param {Event} e
   */
  const handleDragStart = (e) => {
    e.dataTransfer.setData('eid', e.target.dataset.id);
    Current_Drag_Tree_ID = treeid;
  };

  /**
   * DragEnter 事件 改變目標背景顏色
   * @param {Event} e
   * @param {JSX.Element} dropZoneRef 目標ref
   * @param {*} color 目標顏色
   * @returns
   */
  const handleOnDragEnter = (e, dropZoneRef, color) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    if (e.target !== dropZoneRef.current) {
      return;
    }
    if (dropZoneRef.current) {
      dropZoneRef.current.style.backgroundColor = color;
    }
  };

  /**
   * DragLeave事件 離開目標 取消背景顏色
   * @param {Event} e
   * @param {JSX.Element} dropZoneRef
   * @returns
   */
  const handleOnDragLeave = (e, dropZoneRef) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    if (e.relatedTarget.parentElement === null || e.currentTarget.contains(e.relatedTarget)) {
      return;
    }
    if (dropZoneRef.current) {
      dropZoneRef.current.style.backgroundColor = '';
    }
  };

  /**
   * DragOver事件  設定才可以拖放
   * @param {Event} e
   * @returns
   */
  const handleOnDragOver = (e) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    e.preventDefault();
  };

  /**
   * Drop 事件
   * @param {Event} e
   * @param {JSX.Element} dropZoneRef  目標ref
   * @param {string} type dropType
   * @returns
   */
  const handleDrop = (e, dropZoneRef, type) => {
    if (treeid !== Current_Drag_Tree_ID) {
      return;
    }
    e.preventDefault();

    // drop 不會進dragLeave，要清除bgcolor
    if (dropZoneRef.current) {
      dropZoneRef.current.style.backgroundColor = '';
    }

    if (type === dropType.node) {
      handleDropChildren(e);
    } else if (type === dropType.nodeBeside) {
      handleDropBeside(e);
    }
  };

  /**
   * 處理拖拉放入node
   * @param {Event} e handleDrop的 event
   * @returns
   */
  const handleDropChildren = (e) => {
    if (!setValue) {
      return;
    }

    //取被拖曳節點的資料id
    const draggId = e.dataTransfer.getData('eid').toString() || null;
    if (draggId === null) {
      return;
    }

    //drop節點的資料id
    const dropId = e.target.dataset.id.toString();

    //drop自己return
    if (draggId === dropId) {
      return;
    }

    //找出 drag 的節點資料 與 drop的節點資料
    const draggedData = findNodeById(draggId, value);
    const dropData = findNodeById(dropId, value);

    if (!draggedData || !dropData) {
      return;
    }

    //放入原本就在的target children 中 return
    if (nodeHasChildren(dropData) && dropData.children.find((x) => x.id.toString() === draggId)) {
      return;
    }

    //放入自己children中的node return
    if (findNodeById(dropData.id, draggedData)) {
      return;
    }

    //刪除 drag節點資料
    let result = deleteNodeById(draggId, value);

    if (result) {
      if (!dropData.children || !Array.isArray(dropData.children)) {
        dropData.children = [];
      }
      //target加入drag
      dropData.children.push(draggedData);
      setValue([...value]);
      if (onChange) {
        onChange(value);
      }
    }
  };

  /**
   * 處理拖拉插入node旁邊
   * @param {*} e handleDrop的 event
   * @returns
   */
  const handleDropBeside = (e) => {
    if (!setValue) {
      return;
    }
    //取得drag
    const draggId = e.dataTransfer.getData('eid').toString() || null;

    if (draggId === null) {
      return;
    }
    const dragData = findNodeById(draggId, value);

    //取得深度index資料
    const dropStep = e.target.dataset.step.toString();
    if (!dragData) {
      return;
    }

    let stepList = dropStep.split('-');

    let targetData = value;
    //取target parent
    for (let i = 0; i < stepList.length - 1; i++) {
      targetData = targetData[parseInt(stepList[i])].children;
    }

    if (!targetData) {
      return;
    }

    //取target index
    let index;
    if (stepList[stepList.length - 1].includes('last')) {
      index = targetData.length;
    } else {
      index = parseInt(stepList[stepList.length - 1]);
    }

    //判斷位置如果在drag target的上下 return
    if (
      targetData[index]?.id.toString() === draggId ||
      (index - 1 >= 0 && targetData[index - 1]?.id.toString() === draggId)
    ) {
      return;
    }

    //刪除 drag資料
    let result = deleteNodeById(draggId, value);

    if (result) {
      //drag放入drop
      targetData.splice(index, 0, dragData);
      setValue([...value]);
      if (onChange) {
        onChange(value);
      }
    }
  };

  /**
   * tree刪除 node by id
   * @param {*} id node id
   * @param {*} nodes  tree data
   * @returns
   */
  const deleteNodeById = (id, nodes) => {
    for (let i = 0; i < nodes.length; i++) {
      let node = nodes[i];
      if (node.id.toString() === id.toString()) {
        nodes.splice(i, 1);
        return true;
      }
      if (node.children) {
        let deleted = deleteNodeById(id, node.children);
        if (deleted) {
          return true;
        }
      }
    }
    return false;
  };

  /**
   * tree找出節點 by id
   * @param {*} id  node id
   * @param {*} nodes  tree data
   * @returns
   */
  const findNodeById = (id, nodes) => {
    if (!nodes || typeof nodes !== 'object' || (!nodes.children && !Array.isArray(nodes))) {
      return null;
    }

    if (Array.isArray(nodes)) {
      for (let node of nodes) {
        if (node.id.toString() === id.toString()) {
          return node;
        }
        if (node.children && node.children.length > 0) {
          let foundNode = findNodeById(id.toString(), node.children);
          if (foundNode) {
            return foundNode;
          }
        }
      }
    } else {
      if (nodes.id.toString() === id.toString()) {
        return nodes;
      }
      if (nodes.children && nodes.children.length > 0) {
        let foundNode = findNodeById(id.toString(), nodes.children);
        if (foundNode) {
          return foundNode;
        }
      }
    }

    return null;
  };

  /**
   * 判斷是否有children
   * @param {*} node 節點資料
   * @returns
   */
  const nodeHasChildren = (node) => {
    return node.children && node.children.length > 0;
  };

  // 查詢關鍵字節點(tree陣列, 關鍵字)
  // function searchTreeNode(treeNodes, keyword) {
  //   let result = [];
  //   treeNodes.forEach((node) => {
  //     //讓大小寫一致
  //     const labelLowerCase = node.label.toLowerCase();
  //     const urlLowerCase = node.url.toLowerCase();
  //     const keywordLowerCase = keyword.toLowerCase();

  //     // 檢查是否包含關鍵字
  //     if (
  //       labelLowerCase.includes(keywordLowerCase) ||
  //       urlLowerCase.includes(keywordLowerCase)
  //     ) {
  //       // 如果有關鍵字，加入陣列
  //       result.push({
  //         ...node,
  //       });
  //       console.log(result);
  //     }

  //     // 如果有children，進行遞迴
  //     else if (node.children) {
  //       const childResults = searchTreeNode(node.children, keyword);
  //       // 如果子節點包含符合條件的節點，則加入陣列
  //       if (childResults.length > 0) {
  //         result.push({
  //           ...node,
  //           children: childResults,
  //         });
  //       }
  //     }
  //   });
  //   return result;
  // }

  /**
   * 清除搜尋框
   */
  const clearSearch = () => {
    setSearchTerm('');
  };

  return (
    <div
      className={`w-full border-[1px] border-solid border-[#d3d3d3] shadow-sm ${treeBgColor} select-none overflow-hidden`}
    >
      {filterable && (
        <div
          className={`w-full p-4 relative flex items-center gap-3 border-b-[1px] border-solid border-gray-300 `}
        >
          <FontAwesomeIcon icon={faMagnifyingGlass}></FontAwesomeIcon>
          <input
            type="text"
            value={searchTerm}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-sky-300"
            placeholder={filterPlaceholder}
          />
          {searchTerm && (
            <FontAwesomeIcon
              className="text-gray-400 absolute right-6 top-1/2 transform -translate-y-1/2 cursor-pointer"
              icon={faXmark}
              onClick={clearSearch}
            ></FontAwesomeIcon>
          )}
        </div>
      )}
      {/* 搜尋結果 */}
      <ul>
        {filterData.length > 0 && (
          <>
            <div className={`m-2 pb-2 border-b-[2px] border-solid border-gray-400 `}>
              搜尋符合結果 {filterData.length} 筆：
            </div>
            {filterData.map((node, index) => (
              <li key={index} className={'hover:text-[#409eff] hover:bg-[#dcdce0]  cursor-pointer'}>
                <a
                  className="py-4 pl-4 h-full w-full block cursor-pointer"
                  onClick={() => handleChangePage(node)}
                >
                  {node.label}
                </a>
              </li>
            ))}
          </>
        )}
      </ul>
      {/* 目錄 */}
      <ul className="max-h-[calc(100vh-156px)]  scrollbar">
        {value?.map((node, index) => ( 
          node.url === 'AGA' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faGear} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          ) ||
          node.url === 'AGB' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faWrench} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          ) ||
          node.url === 'AGC' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faPlantWilt} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          ) ||
          node.url === 'AGF' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faLeaf} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          ) ||
          node.url === 'AGH' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faFileLines} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          ) ||
          node.url === 'AGI' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faBug} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          ) ||
          node.url === 'AGS' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faMicrochip} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          ) ||
          node.url === 'AGV' && (
            <TreeNode
              key={index}
              node={node}
              folderIcon={<FontAwesomeIcon icon={faMap} className="text-yellow-400" />}
              nodeIcon={nodeIcon}
              depth={0}
              drag={draggable}
              isLast={index === value.length - 1}
              step={`${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
              nodeHasChildren={nodeHasChildren}
            />
          )
        ))}
      </ul>
    </div>
  );
};

/**
 * 
 * @param {*} node  node object
 * @param {*} isLast  是否是最後一筆資料
 * @param {*} step 紀錄資料深度 index 
 * @param {*} depth  資料深度
 * @param {*} drag 是否可拖拉

 * @returns 
 */
const TreeNode = ({
  node,
  isLast,
  step,
  nodeHasChildren,
  handleDragStart,
  handleOnDragOver,
  handleOnDragEnter,
  handleOnDragLeave,
  handleDrop,
  handleOnclick,
  depth,
  drag,
  folderIcon,
  nodeIcon,
}) => {
  const dispatch = useDispatch(); // redux
  const [isOpen, setIsOpen] = useState(false);
  const dropZoneRef = useRef();
  const dropZoneTopRef = useRef();
  const dropZoneDownRef = useRef();

  const handleChangePage = (page) => {
    console.log('目標頁面', page);
    dispatch(setPage(page));
  };

  /**
   * 開啟關閉處理
   * @param {Event} e
   */
  const handleToggle = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  /**
   * 拖拉區域 props object  分node 跟 node插入區域
   * @param {JSX.Element} dropRef drop ref
   * @param {string} color dragEnter 顏色
   * @param {string} type  dropType
   * @returns
   */
  const dropProps = (dropRef, color, type) => {
    return {
      onDragOver: handleOnDragOver,
      onDragEnter: (event) => {
        handleOnDragEnter(event, dropRef, color);
      },
      onDragLeave: (event) => {
        handleOnDragLeave(event, dropRef);
      },
      onDrop: (event) => {
        handleDrop(event, dropRef, type);
      },
    };
  };

  /**
   * 層級越多顏色越深
   * @param {number} depth 深度
   * @returns style filter
   */
  const backgroundFilter = (depth) => {
    return {
      style: {
        filter: `brightness(${100 - 2 * depth}%)`,
      },
    };
  };

  /**
   * 每一層級的margin left
   * @param {*} depth 深度
   * @returns style marginLeft
   */
  const nodeMargin = (depth) => {
    return { style: { marginLeft: `${depth * 20}px` } };
  };
  return (
    <li className={treeBgColor} {...backgroundFilter(depth)}>
      {drag && (
        <div
          ref={dropZoneTopRef}
          className={`h-[6px] pl-2 ${treeBgColor}}`}
          data-step={`${step}`}
          {...nodeMargin(depth)}
          {...dropProps(dropZoneTopRef, dragEnterColor, dropType.nodeBeside)}
        ></div>
      )}

      <a
        data-id={node.id}
        ref={dropZoneRef}
        className={`p-4 pl-2 cursor-pointer flex items-center  hover:text-[${nodeHoverTextColor}] hover:${nodeHoverBgColor}
            ${isOpen && node.children ? 'border-b-[1px] border-solid border-[#dfdfdf]' : ''}`}
        {...(node.children
          ? { onClick: handleToggle }
          : node.url
            ? { onClick: () => handleChangePage(node) }
            : { onClick: () => handleOnclick(node) })}
        // {...(node.children ? { onClick: handleToggle } : (node.url ? { href: node.url } : { onClick: () => handleOnclick(node) }))}

        {...(drag && dropProps(dropZoneRef, dragEnterColor, dropType.node))}
      >
        <div data-id={node.id} className="flex-1">
          <span
            data-id={node.id}
            id={useId()}
            draggable={drag}
            className={`p-1 ${drag && nodeDraggableClass} `}
            onDragStart={handleDragStart}
            {...nodeMargin(depth)}
          >
            <span className="mr-2">{node.children ? folderIcon : nodeIcon}</span>
            {node.label}
          </span>
        </div>
        {node.children && (
          <FontAwesomeIcon
            icon={isOpen ? faAngleUp : faAngleDown}
            className="text-[#B1b1b3] ml-auto"
          ></FontAwesomeIcon>
        )}
      </a>

      {isOpen && node.children && (
        <ul>
          {node.children.map((child, index) => (
            <TreeNode
              key={child.id}
              nodeHasChildren={nodeHasChildren}
              node={child}
              folderIcon={folderIcon}
              nodeIcon={nodeIcon}
              depth={depth + 1}
              open={open}
              drag={drag}
              isLast={index === node.children.length - 1}
              step={`${step}-${index}`}
              handleOnclick={handleOnclick}
              handleDragStart={handleDragStart}
              handleDrop={handleDrop}
              handleOnDragOver={handleOnDragOver}
              handleOnDragEnter={handleOnDragEnter}
              handleOnDragLeave={handleOnDragLeave}
            />
          ))}
        </ul>
      )}
      {isLast && drag && (
        <div
          ref={dropZoneDownRef}
          className={`h-[6px] pl-2 ${treeBgColor}}`}
          {...nodeMargin(depth)}
          {...dropProps(dropZoneDownRef, dragEnterColor, dropType.nodeBeside)}
          data-step={`${step}.last`}
        ></div>
      )}
    </li>
  );
};

const lazyTreeType = () => treedata_prop;
const treedata_prop = PropTypes.shape({
  label: PropTypes.string,
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  icon: PropTypes.element,
  children: PropTypes.arrayOf(lazyTreeType),
});

Tree.propTypes = {
  value: PropTypes.arrayOf(treedata_prop).isRequired,
  setValue: PropTypes.func,
  onChange: PropTypes.func,
  draggable: PropTypes.bool,
  filterable: PropTypes.bool,
};

export default Tree;
