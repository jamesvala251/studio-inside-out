import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { createSeed } from "../data/seed";
import { defaultMilestones, emptyRooms, todayISO, uid } from "../utils";

const StudioContext = createContext(null);
export const DEMO_STORAGE_KEY = "atelieros-demo-v1";

const DESIGNER_NAMES = {
  "Ananya Mehta": "Samruddhi Kulkarni",
  "Rhea Kapoor": "Hitanshu Padaria",
  "Kabir Shah": "Samruddhi Kulkarni",
};

function withCurrentBrand(state) {
  const company = state.company || {};
  const legacy = /atelier/i.test(`${company.name || ""} ${company.email || ""} ${company.website || ""}`);
  if (!legacy) return state;
  const seed = createSeed();
  return {
    ...state,
    company: seed.company,
    employees: seed.employees,
    projects: state.projects.map((project) => ({
      ...project,
      designer: DESIGNER_NAMES[project.designer] || project.designer,
    })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1 || !Array.isArray(parsed.state?.projects)) return null;
    return withCurrentBrand(parsed.state);
  } catch {
    return null;
  }
}

function mapProject(state, projectId, fn) {
  return {
    ...state,
    projects: state.projects.map((project) => (project.id === projectId ? fn(project) : project)),
  };
}

function reducer(state, action) {
  switch (action.type) {
    case "RESET":
      return createSeed();
    case "ADD_CLIENT":
      return { ...state, clients: [...state.clients, action.client] };
    case "UPDATE_CLIENT":
      return {
        ...state,
        clients: state.clients.map((client) => (client.id === action.client.id ? action.client : client)),
      };
    case "ADD_PROJECT":
      return { ...state, projects: [action.project, ...state.projects] };
    case "PATCH_PROJECT":
      return mapProject(state, action.id, (project) => ({ ...project, ...action.patch }));
    case "DELETE_PROJECT":
      return {
        ...state,
        projects: state.projects.filter((project) => project.id !== action.id),
        payments: state.payments.filter((payment) => payment.projectId !== action.id),
      };
    case "ADD_ROOM":
      return mapProject(state, action.projectId, (project) => ({
        ...project,
        rooms: [...project.rooms, action.room],
      }));
    case "UPDATE_ROOM":
      return mapProject(state, action.projectId, (project) => ({
        ...project,
        rooms: project.rooms.map((room) => (room.id === action.roomId ? { ...room, ...action.patch } : room)),
      }));
    case "DELETE_ROOM":
      return mapProject(state, action.projectId, (project) => ({
        ...project,
        rooms: project.rooms.filter((room) => room.id !== action.roomId),
      }));
    case "ADD_ITEM":
      return mapProject(state, action.projectId, (project) => ({
        ...project,
        rooms: project.rooms.map((room) =>
          room.id === action.roomId ? { ...room, items: [...room.items, action.item] } : room,
        ),
      }));
    case "UPDATE_ITEM":
      return mapProject(state, action.projectId, (project) => ({
        ...project,
        rooms: project.rooms.map((room) =>
          room.id === action.roomId
            ? {
                ...room,
                items: room.items.map((item) => (item.id === action.item.id ? action.item : item)),
              }
            : room,
        ),
      }));
    case "DELETE_ITEM":
      return mapProject(state, action.projectId, (project) => ({
        ...project,
        rooms: project.rooms.map((room) =>
          room.id === action.roomId
            ? { ...room, items: room.items.filter((item) => item.id !== action.itemId) }
            : room,
        ),
      }));
    case "ADD_MATERIAL":
      return { ...state, materials: [action.material, ...state.materials] };
    case "UPDATE_MATERIAL":
      return {
        ...state,
        materials: state.materials.map((material) =>
          material.id === action.material.id ? action.material : material,
        ),
      };
    case "DELETE_MATERIAL":
      return {
        ...state,
        materials: state.materials.filter((material) => material.id !== action.id),
        projects: state.projects.map((project) => ({
          ...project,
          rooms: project.rooms.map((room) => ({
            ...room,
            items: room.items.map((item) =>
              item.materialId === action.id ? { ...item, materialId: "" } : item,
            ),
          })),
        })),
      };
    case "ADD_PAYMENT":
      return { ...state, payments: [action.payment, ...state.payments] };
    case "DELETE_PAYMENT":
      return { ...state, payments: state.payments.filter((payment) => payment.id !== action.id) };
    case "UPDATE_MILESTONE":
      return mapProject(state, action.projectId, (project) => ({
        ...project,
        milestones: project.milestones.map((milestone) =>
          milestone.id === action.milestoneId ? { ...milestone, ...action.patch } : milestone,
        ),
      }));
    case "UPDATE_COMPANY":
      return { ...state, company: { ...state.company, ...action.company } };
    case "ADD_EMPLOYEE":
      return { ...state, employees: [...state.employees, action.employee] };
    case "UPDATE_EMPLOYEE":
      return {
        ...state,
        employees: state.employees.map((employee) =>
          employee.id === action.employee.id ? action.employee : employee,
        ),
      };
    case "DELETE_EMPLOYEE":
      return { ...state, employees: state.employees.filter((employee) => employee.id !== action.id) };
    default:
      return state;
  }
}

export function StudioProvider({ children }) {
  const [state, setState] = useState(() => loadState() || createSeed());
  const [toasts, setToasts] = useState([]);

  const dispatch = useCallback((action) => {
    setState((current) => reducer(current, action));
  }, []);

  const toast = useCallback((message, tone = "ok") => {
    const id = uid("toast");
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify({ version: 1, state }));
    } catch {
      /* demo storage is optional */
    }
  }, [state]);

  const addClient = useCallback(
    (data) => {
      const client = { id: uid("CLT"), ...data };
      dispatch({ type: "ADD_CLIENT", client });
      toast(`${client.name} added to the studio register`);
      return client;
    },
    [dispatch, toast],
  );

  const updateClient = useCallback(
    (client) => {
      dispatch({ type: "UPDATE_CLIENT", client });
      toast("Client details saved");
    },
    [dispatch, toast],
  );

  const createProject = useCallback(
    (fields) => {
      const project = {
        notes: "",
        area: "",
        targetDate: "",
        configuration: "Residence",
        validDays: 30,
        quotationDate: todayISO(),
        quotationNo: `ATQ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
        ...fields,
        id: uid("PRJ"),
        rooms: emptyRooms(),
        milestones: defaultMilestones(fields.startDate || todayISO()),
      };
      dispatch({ type: "ADD_PROJECT", project });
      toast("Project created. Add the room-wise scope next.");
      return project;
    },
    [dispatch, toast],
  );

  const patchProject = useCallback(
    (id, patch) => {
      dispatch({ type: "PATCH_PROJECT", id, patch });
      toast("Project updated");
    },
    [dispatch, toast],
  );

  const deleteProject = useCallback(
    (id) => {
      dispatch({ type: "DELETE_PROJECT", id });
      toast("Project removed from this demo");
    },
    [dispatch, toast],
  );

  const addRoom = useCallback(
    (projectId, name) => {
      const created = { id: uid("RM"), name, items: [] };
      dispatch({ type: "ADD_ROOM", projectId, room: created });
      toast(`${name} added`);
      return created;
    },
    [dispatch, toast],
  );

  const renameRoom = useCallback(
    (projectId, roomId, name) => {
      dispatch({ type: "UPDATE_ROOM", projectId, roomId, patch: { name } });
    },
    [dispatch],
  );

  const deleteRoom = useCallback(
    (projectId, roomId) => {
      dispatch({ type: "DELETE_ROOM", projectId, roomId });
      toast("Room removed");
    },
    [dispatch, toast],
  );

  const saveItem = useCallback(
    (projectId, roomId, item) => {
      if (item.id) {
        dispatch({ type: "UPDATE_ITEM", projectId, roomId, item });
        toast("Work item updated");
        return item;
      }
      const created = { ...item, id: uid("IT") };
      dispatch({ type: "ADD_ITEM", projectId, roomId, item: created });
      toast("Work item added");
      return created;
    },
    [dispatch, toast],
  );

  const deleteItem = useCallback(
    (projectId, roomId, itemId) => {
      dispatch({ type: "DELETE_ITEM", projectId, roomId, itemId });
      toast("Work item deleted");
    },
    [dispatch, toast],
  );

  const addMaterial = useCallback(
    (data) => {
      const material = { id: uid("MAT"), standard: false, ...data };
      dispatch({ type: "ADD_MATERIAL", material });
      toast("Material added to the library");
      return material;
    },
    [dispatch, toast],
  );

  const updateMaterial = useCallback(
    (material) => {
      dispatch({ type: "UPDATE_MATERIAL", material });
      toast("Specification saved");
    },
    [dispatch, toast],
  );

  const deleteMaterial = useCallback(
    (id) => {
      dispatch({ type: "DELETE_MATERIAL", id });
      toast("Material removed");
    },
    [dispatch, toast],
  );

  const addPayment = useCallback(
    (data) => {
      const payment = { id: uid("PAY"), ...data, amount: Math.round(Number(data.amount) || 0) };
      dispatch({ type: "ADD_PAYMENT", payment });
      toast("Payment recorded");
      return payment;
    },
    [dispatch, toast],
  );

  const deletePayment = useCallback(
    (id) => {
      dispatch({ type: "DELETE_PAYMENT", id });
      toast("Payment removed");
    },
    [dispatch, toast],
  );

  const updateMilestone = useCallback(
    (projectId, milestoneId, patch) => {
      dispatch({ type: "UPDATE_MILESTONE", projectId, milestoneId, patch });
    },
    [dispatch],
  );

  const updateCompany = useCallback(
    (company) => {
      dispatch({ type: "UPDATE_COMPANY", company });
      toast("Company profile saved on this browser");
    },
    [dispatch, toast],
  );

  const addEmployee = useCallback(
    (data) => {
      const employee = { id: uid("EMP"), ...data };
      dispatch({ type: "ADD_EMPLOYEE", employee });
      toast(`${employee.name} added`);
      return employee;
    },
    [dispatch, toast],
  );

  const updateEmployee = useCallback(
    (employee) => {
      dispatch({ type: "UPDATE_EMPLOYEE", employee });
    },
    [dispatch],
  );

  const deleteEmployee = useCallback(
    (id) => {
      dispatch({ type: "DELETE_EMPLOYEE", id });
      toast("Team member removed");
    },
    [dispatch, toast],
  );

  const resetDemo = useCallback(() => {
    dispatch({ type: "RESET" });
    toast("Sample studio restored");
  }, [dispatch, toast]);

  const value = {
    ...state,
    toasts,
    toast,
    addClient,
    updateClient,
    createProject,
    patchProject,
    deleteProject,
    addRoom,
    renameRoom,
    deleteRoom,
    saveItem,
    deleteItem,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    addPayment,
    deletePayment,
    updateMilestone,
    updateCompany,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    resetDemo,
  };

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const context = useContext(StudioContext);
  if (!context) throw new Error("useStudio must be used within StudioProvider");
  return context;
}
