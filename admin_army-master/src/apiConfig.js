const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL ||
  "http://localhost/admin_army/api";
const LOCAL=
  process.env.REACT_APP_API_BASE_URL ||
  "http://localhost";
  const LOCALHOST =
  process.env.REACT_APP_API_BASE_URL ||
  "http://localhost/";
  const ADMINARMY =
  process.env.REACT_APP_API_BASE_URL ||
  "http://localhost/admin_army/";
const UPLOAD_BASE_URL =
  process.env.REACT_APP_UPLOAD_BASE_URL ||
  "http://localhost/admin_army/api/uploads/";
  export const API = {
  LOGIN: `${API_BASE_URL}/login.php`,
  ADMIN: `${API_BASE_URL}/create_admin.php`,

  
  DELETE_USER: `${API_BASE_URL}/delete/delete_user.php`,
  DELETE_CIRCLE: `${API_BASE_URL}/delete/delete_circle.php`,
  DELETE_CIRCLESPRESIDENT: `${API_BASE_URL}/delete/delete_circlespresident.php`,
  DELETE_CITY: `${API_BASE_URL}/delete/delete_city.php`,
  DELETE_DELEGATE: `${API_BASE_URL}/delete/delete_delegate.php`,
  DELETE_GOVERNORATE: `${API_BASE_URL}/delete/delete_governorate.php`,
  DELETE_GOVERNORATE_SECRETARY: `${API_BASE_URL}/delete/delete_governorate_secretary.php`,
  DELETE_JUDICIARY: `${API_BASE_URL}/delete/delete_judiciary.php`,
  DELETE_MILITARY: `${API_BASE_URL}/delete/delete_military.php`,
  DELETE_RANK: `${API_BASE_URL}/delete/delete_rank.php`,
  DELETE_SPECIALTY: `${API_BASE_URL}/delete/delete_specialty.php`,
  DELETE_WIRE: `${API_BASE_URL}/delete/delete_wire.php`,

  
  get_ACCESS_LEVEL: `${API_BASE_URL}/get/get_access_level.php`,
  get_affiliation_range: `${API_BASE_URL}/get/get_affiliation_range.php`,
  get_circlespresident: `${API_BASE_URL}/get/get_circlespresident.php`,
  get_MilitaryById:`${API_BASE_URL}/get/get_military_by_id.php`,
  get_MemberById:`${API_BASE_URL}/get/get_member_by_id.php`,
  get_MilitaryList: `${API_BASE_URL}/get/get_military_list.php`,
  get_Militarydead: `${API_BASE_URL}/get/get_military_dead.php`,
  get_Militaryfired: `${API_BASE_URL}/get/get_military_fired.php`,
  get_Militaryresignation: `${API_BASE_URL}/get/get_military_resignation.php`,
  get_Militarysingle: `${API_BASE_URL}/get/get_military_single.php`,
  get_Rank: `${API_BASE_URL}/get/get_rank.php`,
  get_judiciary: `${API_BASE_URL}/get/get_judiciary.php`,
  get_judiciary_all: `${API_BASE_URL}/get/get_judiciary_all.php`,
  get_delegate: `${API_BASE_URL}/get/get_delegate.php`,
  get_governorates: `${API_BASE_URL}/get/get_governorates.php`,
  get_governorate_secretary: `${API_BASE_URL}/get/get_governorate_secretary.php`,
  get_governoratesall: `${API_BASE_URL}/get/get_governorates_all.php`,
  get_Cities: `${API_BASE_URL}/get/get_cities.php`,
  get_Citiesall: `${API_BASE_URL}/get/get_cities_all.php`,
  get_Circles: `${API_BASE_URL}/get/get_circles.php`,
  get_SingleMilitary: `${API_BASE_URL}/get/get_single_military.php`,
  get_specialty: `${API_BASE_URL}/get/get_specialty.php`,
  get_user: `${API_BASE_URL}/get/get_user.php`,
  get_userlist: `${API_BASE_URL}/get/get_userS_list.php`,
  get_wire: `${API_BASE_URL}/get/get_wire.php`,

 
  INSERT_CIRCLE: `${API_BASE_URL}/insert/insert_circle.php`,
  INSERT_CIRCLESPRESIDENT: `${API_BASE_URL}/insert/insert_circlespresident.php`,
  INSERT_CITY: `${API_BASE_URL}/insert/insert_city.php`,
  INSERT_DELEGATE: `${API_BASE_URL}/insert/insert_delegate.php`,
  INSERT_GOVERNORATE: `${API_BASE_URL}/insert/insert_governorate.php`,
  INSERT_GOVERNORATE_SECRETARY: `${API_BASE_URL}/insert/insert_governorate_secretary.php`,
  INSERT_JUDICIARY: `${API_BASE_URL}/insert/insert_judiciary.php`,
  INSERT_MILITARY: `${API_BASE_URL}/insert/insert_military.php`,
  INSERT_RANK: `${API_BASE_URL}/insert/insert_rank.php`,
  INSERT_SPECIALTY: `${API_BASE_URL}/insert/insert_specialty.php`,
  INSERT_WIRE: `${API_BASE_URL}/insert/insert_wire.php`,


UPDATE_CIRCLE: `${API_BASE_URL}/update/update_circle.php`,
UPDATE_CIRCLESPRESIDENT: `${API_BASE_URL}/update/update_circlespresident.php`,
UPDATE_CITY: `${API_BASE_URL}/update/update_city.php`,
UPDATE_DELEGATE: `${API_BASE_URL}/update/update_delegate.php`,
UPDATE_GOVERNORATE: `${API_BASE_URL}/update/update_governorate.php`,
UPDATE_GOVERNORATE_SECRETARY: `${API_BASE_URL}/update/update_governorate_secretary.php`,
UPDATE_JUDICIARY: `${API_BASE_URL}/update/update_judiciary.php`,
UPDATE_MILITARY: `${API_BASE_URL}/update/update_military.php`,
UPDATE_RANK: `${API_BASE_URL}/update/update_rank.php`,
UPDATE_SPECIALTY: `${API_BASE_URL}/update/update_specialty.php`,
UPDATE_STATUS: `${API_BASE_URL}/update/update_status.php`,
UPDATE_WIRE: `${API_BASE_URL}/update/update_wire.php`,
update_rank_wire: `${API_BASE_URL}/update/update_rank_wire.php`,

card:`${API_BASE_URL}/mark_card_printed.php`,
LOCAL:LOCAL,
LOCALHOST:LOCALHOST,
ADMINARMY:ADMINARMY,
UPLOAD: UPLOAD_BASE_URL,
};