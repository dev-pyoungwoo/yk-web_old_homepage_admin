import React, { ReactNode, useActionState } from "react";
import CheckIcon from "@/assets/icon/CheckIcon";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useMessageStore } from "@/store/MessageStore";
import { isNotModify } from "@/lib/validationUtils";

type ContainerBoxProps<T> = {
  title: string;
  redirectUrl?: string;
  children: ReactNode;
  isRequiredDescription?: boolean;
  initialValues?: T;
  state?: T;
  validation?: (data: T) => unknown;
  onSave?: (data: T) => Promise<void>;
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
};

const Footer = ({
  disabled = false,
  validation,
  redirectUrl,
}: {
  disabled?: boolean;
  validation: () => boolean | unknown;
  redirectUrl?: string;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const { id } = useParams();

  const redirectListUrl = redirectUrl || pathname.replace(`/${id}`, "");

  const { actions: handleMessage } = useMessageStore();

  return (
    <div className={`flex justify-between gap-[2rem] pt-[5rem]`}>
      <div className={`invisible`}></div>
      <PrimaryButton
        title={"저장"}
        size={"lg"}
        type={"submit"}
        onClick={(event) => {
          event.preventDefault();

          if (validation() !== true) return;

          handleMessage.confirm("저장하시겠습니까?", () => {
            const target = event.target as HTMLButtonElement;
            const form = target.closest("form") as HTMLFormElement;
            form?.requestSubmit();
          });
        }}
        disabled={disabled}
      />
      <InfoButton
        title={"목록으로"}
        size={"lg"}
        onClick={() => router.replace(redirectListUrl)}
      />
    </div>
  );
};

const SaveContainerBox = <T extends object>({
  title = "타이틀을 입력하세요.",
  redirectUrl,
  isRequiredDescription = true,
  onSave,
  children,
  initialValues,
  state,
  validation,
  onSubmit,
}: ContainerBoxProps<T>) => {
  const router = useRouter();
  const { actions: handleMessage } = useMessageStore();

  const [, formAction, isPending] = useActionState(async () => {
    // validation 통과 후 비동기 처리 ( save/update 등등 )
    if (typeof onSave !== "function") {
      console.log("onSave is not function");
      return;
    }
    await onSave(state as T);

    // redirect url 이 존재 할 경우 redirec
    if (redirectUrl) router.replace(redirectUrl);
  }, null);

  return (
    <form action={formAction} onSubmit={onSubmit}>
      <section>
        <article
          className={`flex justify-between items-end 
        border-b border-solid border-primary
        mb-[5rem] pb-[2rem]
        `}>
          <h2 className="text-heading1-semi">{title}</h2>
          {isRequiredDescription && (
            <span className={`px-[2rem] text-body4-semi flex gap-[1rem]`}>
              <CheckIcon />
              필수 입력 사항
            </span>
          )}
        </article>
        {children}
        <Footer
          redirectUrl={redirectUrl}
          disabled={isPending}
          validation={() => {
            if (typeof validation !== "function") return true;

            if (initialValues && state && isNotModify(initialValues, state))
              return handleMessage.alert("변경 사항이 없습니다.");

            // validation 영역
            const validationState = validation(state as T);

            if (typeof validationState === "string")
              return handleMessage.alert(validationState);

            return validationState === true;
          }}
        />
      </section>
    </form>
  );
};

export default SaveContainerBox;
