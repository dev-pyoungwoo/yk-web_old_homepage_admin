"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createAccount } from "../../../_lib/actions";
import { Input } from "@/components/ui/input";
import Select from "@/components/inputs/Select";

// 별도의 컴포넌트로 분리하여 useFormStatus 사용
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primary" disabled={pending}>
      {pending ? "생성 중..." : "계정 생성"}
    </button>
  );
}

type FormState = { error?: string; success?: boolean; password?: string };

const initialState: FormState = {};

// useActionState는 클라이언트 컴포넌트에서 사용
const AccountFormModal = () => {
  const [state, formAction] = useActionState<FormState, FormData>(
    createAccount,
    initialState
  );

  return (
    <div className="text-4xl">
      <h2>계정 생성</h2>
      {state?.password && (
        <div className="text-green-600">
          계정이 생성되었습니다. 비밀번호: {state.password}
        </div>
      )}
      <form
        action={formAction}
        className="flex flex-col gap-3"
        autoComplete="off">
        <label>
          이메일
          <Input
            type="email"
            name="email"
            defaultValue={"test@test.com"}
            required
            className="input input-bordered w-full"
          />
        </label>
        <label>
          이름
          <Input
            type="text"
            name="name"
            required
            className="input input-bordered w-full"
            defaultValue={"test"}
          />
        </label>
        <label>
          역할
          <Select
            name="role"
            required
            className="select select-bordered w-full"
            items={[
              { id: "ADMIN", text: "ADMIN" },
              { id: "SUPER_ADMIN", text: "SUPER_ADMIN" },
              { id: "MANAGER", text: "MANAGER" },
            ]}
            defaultValue="MANAGER"></Select>
        </label>
        <SubmitButton />
        {state?.error && <div className="text-red-500">{state.error}</div>}
        {state?.success && (
          <div className="text-green-600">계정이 생성되었습니다.</div>
        )}
      </form>
    </div>
  );
};

export default AccountFormModal;
