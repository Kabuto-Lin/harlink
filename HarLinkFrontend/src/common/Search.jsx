import { createId } from '../CustomHook/func';
import Modal from '../components/Modal';
import { fetchData } from '../CustomHook/api';
import { useDispatch } from 'react-redux';
import { setLoading } from '../store';
import Swal from 'sweetalert2';

const Search = ({
  showModal,
  setShowModal,
  progApi,
  handleSubmit,
  methods,
  setTempValue,
  children,
  searchedEvent,
  prepareSearchEvent,
}) => {
  const dispatch = useDispatch(); // redux

  //篩選出有value的屬性
  const dataHasValue = (obj) => {
    return Object.fromEntries(
      Object.entries(obj).filter(
        ([key, value]) =>
          (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') &&
          value !== '',
      ),
    );
  };

  /* 搜尋彈窗-送出查詢 */
  const onSearchModalSubmit = async (formData) => {
    const searchData = formData.searchTerm;

    try {
      dispatch(setLoading(true));
      const searchResult = await fetchData(`${progApi}/Search`, 'POST', searchData);

      // 畫面渲染
      const tempData = searchResult.masterData?.map((item) => {
        return { ...item, id: createId() };
      });
      methods.reset({
        ...methods.getValues(),
        masterData: tempData,
      });
      setTempValue(tempData);
      if (searchedEvent) {
        searchedEvent();
      }
    } catch (err) {
      console.log(err);
    } finally {
      dispatch(setLoading(false));
    }

    return true;
  };

  const preCheckSearch = () => {
    return new Promise((resolve) => {
      let thenable = {
        then: () => {
          if (l_arg.cancel) {
            if (l_arg.message != '') {
              Swal.fire(l_arg.message, '', 'warning');
            }
          } else if (l_arg.passError) {
            onSearchModalSubmit(methods.getValues());
          } else {
            handleSubmit(onSearchModalSubmit)();
          }

          resolve(true);
        },
      };
      let l_arg = {
        message: '',
        cancel: false,
        async: false,
        defer: thenable,
        passError: false,
      };

      if (prepareSearchEvent) {
        prepareSearchEvent(l_arg);
      }

      if (l_arg.async === false) {
        Promise.resolve(l_arg.defer);
      }
    });
  };

  return (
    <Modal
      show={showModal}
      setShow={setShowModal}
      // submit={handleSubmit(onSearchModalSubmit)}
      submit={preCheckSearch}
      //cancel={()=>reset(initFilterConditions)}
      title="查詢視窗"
    >
      {children}
    </Modal>
  );
};

export default Search;
