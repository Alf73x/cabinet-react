import {
  useEffect,
  useId,
  useRef,
} from "react";

import "./CloseButton.css";

import {
  useMobileBack,
} from "../context/MobileBackContext";

type Props = {
  onClick: () => void;
  desktop?: boolean;
};

export default function CloseButton({
  onClick,
  desktop = false,
}: Props) {
  const id = useId();

  const onClickRef = useRef(onClick);

  const {
    register,
    unregister,
    requestClose,
  } = useMobileBack();

  useEffect(() => {
    onClickRef.current = onClick;
  }, [onClick]);

  useEffect(() => {
    /*
     * desktop=true означает:
     * кнопка всегда работает напрямую,
     * без MobileBackContext.
     */
    if (desktop) {
      return;
    }

    if (window.innerWidth > 768) {
      return;
    }

    register(
      id,
      () => {
        onClickRef.current();
      },
    );

    return () => {
      unregister(id);
    };
  }, [
    id,
    desktop,
    register,
    unregister,
  ]);

  function handleClick() {
    /*
     * Для desktop=true всегда вызываем
     * переданный onClick напрямую,
     * даже если ширина экрана mobile.
     */
    if (desktop) {
      onClickRef.current();
      return;
    }

    /*
     * Обычный desktop.
     */
    if (window.innerWidth > 768) {
      onClickRef.current();
      return;
    }

    /*
     * Обычный mobile CloseButton:
     * X и Android Back используют
     * MobileBackContext.
     */
    requestClose(id);
  }

  return (
    <button
      type="button"
      className={
        desktop
          ? "close-button close-button-desktop"
          : "close-button"
      }
      onClick={handleClick}
      aria-label="Закрыть"
      title="Закрыть"
    >
      ✕
    </button>
  );
}