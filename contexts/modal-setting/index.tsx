"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ModalData = Record<string, unknown>;

interface ModalContextType {
  modals: Record<string, boolean>;

  modalData: Record<string, ModalData | null>;
  openModal: (name: string, data?: ModalData) => void;

  toggleModal: (name: string, data?: ModalData) => void;
  closeModal: (name: string) => void;
  closeAllModals: () => void;

  updateModalData: (name: string, data: ModalData) => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useSettingModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useSettingModal must be used within a SettingModalProvider");
  }
  return context;
};

const CLEAR_DATA_DELAY_MS = 200;

export const SettingModalProvider = ({ children }: { children: ReactNode }) => {
  const [modals, setModals] = useState<Record<string, boolean>>({});
  const [modalData, setModalData] = useState<Record<string, ModalData | null>>({});

  const setData = useCallback((name: string, data?: ModalData) => {
    if (data) setModalData((prev) => ({ ...prev, [name]: data }));
  }, []);

  const openModal = useCallback(
    (name: string, data?: ModalData) => {
      setModals((prev) => ({ ...prev, [name]: true }));
      setData(name, data);
    },
    [setData],
  );

  const toggleModal = useCallback(
    (name: string, data?: ModalData) => {
      setModals((prev) => ({ [name]: !prev[name] }));
      setData(name, data);
    },
    [setData],
  );

  const closeModal = useCallback((name: string) => {
    setModals((prev) => ({ ...prev, [name]: false }));
    setTimeout(() => {
      setModalData((prev) => ({ ...prev, [name]: null }));
    }, CLEAR_DATA_DELAY_MS);
  }, []);

  const closeAllModals = useCallback(() => {
    setModals({});
    setModalData({});
  }, []);

  const updateModalData = useCallback((name: string, data: ModalData) => {
    setModalData((prev) => ({ ...prev, [name]: { ...prev[name], ...data } }));
  }, []);

  const value = useMemo(
    () => ({
      modals,
      modalData,
      openModal,
      toggleModal,
      closeModal,
      closeAllModals,
      updateModalData,
    }),
    [
      modals,
      modalData,
      openModal,
      toggleModal,
      closeModal,
      closeAllModals,
      updateModalData,
    ],
  );

  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
};
