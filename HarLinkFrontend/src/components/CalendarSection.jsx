import React from 'react';
import PropTypes from 'prop-types';
import { faBarcode } from '@fortawesome/free-solid-svg-icons/faBarcode';
import { faBarChart } from '@fortawesome/free-solid-svg-icons';

const CalendarSection = ({ title, openModal, edit, bars, type, allWidth }) => {
  // console.log('CalendarSection', bars);
    return (
      <div className="tr w-full flex mb-4 border-b-2 border-solid border-slate-300" style={{width: (allWidth !== 0 && `${allWidth}px`)}}>
      <div className="th th1 w-[100px] text-lg mb-2 text-center">
        <p>{title}</p>
        <button
          type="button"
          className="btn btn-default w-full mt-2 border border-gray-300 bg-white"
          onClick={openModal}
        >
          ＋
        </button>
      </div>
      <div className='w-[100px] text-[18px] py-0'>
      {bars.map((bar) => (
        bar.workType === type &&
            <div
              key={bar.id}
              className="m-1 bar rounded-sm text-white text-center bg-green-500 overflow-hidden text-ellipsis whitespace-nowrap cursor-pointer"
              style={{
                marginLeft: bar.leftMargin,
                width: '120px',
              }}
              // onClick={() => console.log(`Clicked bar with ID: ${bar.id}`)}
              onClick={() => edit(bar)}
            >
              {bar.workName}
            </div>
          ))}
      </div>
      {/* <div className="th m1"></div>
      <br className="CLEAR" /> */}
    </div>
    );
};

CalendarSection.propTypes = {
    title: PropTypes.string,
    openModal: PropTypes.func,
    edit: PropTypes.func,
    bars: PropTypes.array,
    type: PropTypes.string,
    allWidth: PropTypes.number,
};

export default CalendarSection;
