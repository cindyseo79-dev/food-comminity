'use client';

import { useId, useRef, useState, type DragEvent } from 'react';

import { Button } from './Button';
import { Icon } from '../icons/Icon';
import { Text } from '../typography/Text';
import { FILE_STATUS, type FileStatus } from './content-spec';

export type UploadFile = {
  id: string;
  name: string;
  status: FileStatus;
  /** `uploading` 상태의 진행률 (0–100). 원본: "업로드 중 · 64%". */
  progress?: number;
};

export type FileUploaderProps = {
  /**
   * 드롭존 위 안내. 기본값은 원본 문구.
   *
   * `error` 일 때도 이 값이 있으면 그대로 쓴다 — 에러 사유는 화면마다 다르다.
   * (등록 화면 dNx5v 는 "사진을 1장 이상 추가해주세요", 컴포넌트 시안은 형식 오류를 예시로 든다.)
   * 지정하지 않으면 컴포넌트 시안의 기본 에러 문구로 떨어진다.
   */
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  /** 파일이 선택되거나 드롭됐을 때. */
  onFiles: (files: File[]) => void;
  /** 표시할 파일 목록 — 업로드 진행은 소비자가 관리하는 제어형 데이터다. */
  files?: UploadFile[];
  onRemove?: (id: string) => void;
  accept?: string;
  className?: string;
};

const STATUS_LABEL: Record<FileStatus, (file: UploadFile) => string> = {
  uploading: (file) => `업로드 중${file.progress != null ? ` · ${file.progress}%` : ''}`,
  complete: () => '업로드 완료',
  error: () => '업로드 실패',
};

/**
 * Pencil `FileUploader/{Default,Dragover,Disabled,Error}`.
 *
 * 상태 매핑:
 * - `Dragover` -> 내부 상태. 실제 드래그 이벤트로만 진입한다 (프로퍼티로 열지 않음 —
 *   Focused 를 프로퍼티로 열지 않는 것과 같은 이유)
 * - `Disabled` / `Error` -> 프로퍼티
 *
 * 업로드 자체는 하지 않는다 — 파일 선택·드롭을 `onFiles` 로 알리고, 진행 상태는
 * `files` 로 받아 그리는 제어형 컴포넌트다. 네트워크는 소비자 소관.
 */
export function FileUploader({
  helperText,
  error = false,
  disabled = false,
  onFiles,
  files = [],
  onRemove,
  accept = 'image/jpeg,image/png',
  className,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [dragover, setDragover] = useState(false);

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragover(false);
    if (disabled) return;

    const dropped = [...event.dataTransfer.files];
    if (dropped.length > 0) onFiles(dropped);
  }

  const dropzoneBorder = disabled
    ? 'border border-border-disabled bg-background-disabled opacity-70'
    : dragover
      ? 'border-2 border-border-focus bg-background-elevated'
      : error
        ? 'border border-border-error bg-background-elevated'
        : 'border border-border-default bg-background-elevated';

  return (
    <div
      className={[
        'flex flex-col gap-2 rounded-12 border border-border-default bg-background-default p-3',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <Text
        variant="label-md"
        aria-disabled={disabled || undefined}
        className={disabled ? 'text-text-disabled' : error ? 'text-text-error' : 'text-text-muted'}
      >
        {helperText ?? (error ? '지원하지 않는 파일 형식입니다.' : 'JPG, PNG · 최대 10MB')}
      </Text>

      <div
        data-dragover={dragover || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragover(true);
        }}
        onDragLeave={() => setDragover(false)}
        onDrop={handleDrop}
        className={`flex h-[132px] flex-col items-center justify-center gap-2 rounded-10 px-4 ${dropzoneBorder}`}
      >
        <Icon
          name="image"
          size={24}
          className={
            disabled
              ? 'text-text-disabled'
              : dragover
                ? 'text-text-brand'
                : error
                  ? 'text-text-error'
                  : 'text-text-muted'
          }
        />
        <Text
          variant="body-md"
          aria-disabled={disabled || undefined}
          className={`text-center ${disabled ? 'text-text-disabled' : 'text-text-default'}`}
        >
          {dragover ? '여기에 파일을 놓아주세요' : '사진을 끌어놓거나 파일을 선택하세요'}
        </Text>
        <Button
          size="sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          파일 선택
        </Button>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple
          disabled={disabled}
          className="sr-only"
          aria-label="파일 선택"
          onChange={(event) => {
            const picked = [...(event.target.files ?? [])];
            if (picked.length > 0) onFiles(picked);
            event.target.value = '';
          }}
        />
      </div>

      {files.map((file) => {
        const status = FILE_STATUS[file.status];
        return (
          <div
            key={file.id}
            data-testid={`file-${file.id}`}
            className={`flex h-16 items-center gap-2.5 rounded-8 border bg-background-elevated p-2 ${
              file.status === 'error' ? 'border-border-error' : 'border-border-default'
            }`}
          >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-[6px] bg-background-surface">
              <Icon name="image" size={24} className="text-text-muted" />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <Text variant="body-md" className="truncate text-text-default">
                {file.name}
              </Text>
              <Text variant="label-md" className={status.textClass}>
                {STATUS_LABEL[file.status](file)}
              </Text>
            </div>

            <Icon
              name={status.icon}
              size={16}
              className={`shrink-0 ${status.iconClass} ${file.status === 'uploading' ? 'motion-safe:animate-spin' : ''}`}
            />

            {onRemove ? (
              // 원본의 "Delete File Button" 은 IconButton/Heart/Ghost 를 재사용하며
              // 아이콘을 교체하지 않아 heart 가 muted 로 그려져 있다 — 이름이 Delete 이므로
              // 재사용 후 교체를 잊은 것으로 판단하고 delete 아이콘을 쓴다.
              <button
                type="button"
                aria-label={`${file.name} 삭제`}
                onClick={() => onRemove(file.id)}
                className="flex size-10 shrink-0 items-center justify-center rounded-full text-text-muted outline-none hover:bg-background-surface focus-visible:outline-2 focus-visible:outline-border-focus"
              >
                <Icon name="delete" size={20} />
              </button>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
