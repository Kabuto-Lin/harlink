// YMA002Q 使用 工具列元件
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGear } from '@fortawesome/free-solid-svg-icons';

const Toolbar = ({ title, className = '' }) => {
  return (
    <div className={`mb-6 ${className}`}>
      <h1 className="text-2xl font-bold text-gray-800">
        <FontAwesomeIcon icon={faGear} className="mr-2" />
        {title}
      </h1>
    </div>
  );
};

export default Toolbar;
