export const API_URL = "http://localhost:3000/api";
export const API_KEY = process.env.REACT_APP_API_KEY ;

export const API_ENDPOINTS = {
  REGISTER: "/auth/register",
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  FORGOT_PASSWORD: "/auth/forgot-password",
  VERIFY_RESET_CODE: "/auth/verify-reset-code",
  RESET_PASSWORD: "/auth/reset-password",
  SET_NEW_PASSWORD:"/auth/set-new-password",
  
  ADD_USER: "/auth/addUser",
  GET_ALL_USERS: "/auth/all",
  UPDATE_USER: "/auth/updateUser",
  DELETE_USER: "/auth/deleteUser",

  GET_PROJECTS: "/projects/getprojects",
  GET_PROJECTS_DETAILS: "/getProjectDetails",
  ADD_PROJECT: "/projects/addprojects",
  UPDATE_PROJECT: "/projects/updateprojects",
  DELETE_PROJECT: "/projects/deleteprojects",
  GET_PROJECT_TASKS: '/projects/getprojectTasks',
  GET_PROJECT_USERS: "/projects/getprojectUsers",
   ADD_USER_TO_PROJECT: "/projects/adduserproject",
  REMOVE_USER_FROM_PROJECT: "/projects/deleteUserproject",

  ADD_TASK: "/tasks/addtask",
  GET_TASKS: "/tasks/gettasks",
  GET_TASKS_BY_PROJECT: "/tasks/gettasksbyproject",
  UPDATE_TASK: "tasks/updatetask",
  DELETE_TASK: "/tasks/deletetask",

};