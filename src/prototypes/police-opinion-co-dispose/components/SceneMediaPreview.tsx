import React, { useState } from 'react';
import { Modal, Tag } from 'antd';
import { Image as ImageIcon, Play, Video } from 'lucide-react';
import { SceneMediaFile } from '../types';

export const SceneThumbnailCell: React.FC<{ files: SceneMediaFile[] }> = ({ files }) => {
  const [previewOpen, setPreviewOpen] = useState(false);

  if (!files || !files.length) {
    return <span className="text-[12px] text-[#999]">暂无附件</span>;
  }

  const first = files[0];
  const videoCount = files.filter((f) => f.type === 'video').length;
  const imageCount = files.filter((f) => f.type === 'image').length;
  const hintTitle = videoCount && imageCount ? '图片视频' : videoCount ? '现场视频' : '现场图片';
  const subText = [
    videoCount ? `${videoCount}个视频` : '',
    imageCount ? `${imageCount}张图片` : '',
  ]
    .filter(Boolean)
    .join(' / ');

  return (
    <>
      <div
        onClick={(e) => {
          e.stopPropagation();
          setPreviewOpen(true);
        }}
        className="relative w-full h-[64px] rounded overflow-hidden cursor-pointer group border border-[#E5E7EB]"
        style={{
          background: `linear-gradient(135deg, ${first.accentColor}dd 0%, #1e293b 100%)`,
        }}
      >
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_30%,#fff,transparent_60%)]" />
        {first.type === 'video' && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/55 border border-white/75 flex items-center justify-center text-white group-hover:scale-110 transition-transform">
            <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
          </div>
        )}
        <div className="absolute inset-x-1.5 bottom-1 flex items-end justify-between gap-1 text-white">
          <span className="text-[11px] font-semibold truncate">{hintTitle}</span>
          <span className="text-[10px] opacity-80 shrink-0">{subText}</span>
        </div>
      </div>

      <Modal
        open={previewOpen}
        onCancel={(e) => {
          e.stopPropagation();
          setPreviewOpen(false);
        }}
        footer={null}
        width={680}
        title="现场音视频与图片材料预览"
      >
        <div
          className="grid grid-cols-2 gap-3 py-2"
          onClick={(e) => e.stopPropagation()}
        >
          {files.map((file, idx) => (
            <div
              key={file.id}
              className="rounded-lg border border-[#E5E7EB] overflow-hidden bg-[#F9FAFB]"
            >
              <div
                className="h-[140px] relative flex flex-col items-center justify-center text-white p-3"
                style={{
                  background: `linear-gradient(135deg, ${file.accentColor} 0%, #0f172a 100%)`,
                }}
              >
                <span className="absolute top-2 left-2 w-5 h-5 rounded-full bg-black/50 text-[11px] flex items-center justify-center">
                  {idx + 1}
                </span>
                {file.type === 'video' ? (
                  <Video className="w-8 h-8 opacity-90 mb-1.5" />
                ) : (
                  <ImageIcon className="w-8 h-8 opacity-90 mb-1.5" />
                )}
                <div className="text-[13px] font-semibold">{file.sceneTag}</div>
                <div className="text-[11px] opacity-80 mt-0.5">{file.toneText}</div>
              </div>
              <div className="p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-[#222] truncate">
                    {file.name}
                  </div>
                  <div className="text-[11px] text-[#666]">{file.sizeText}</div>
                </div>
                <div className="flex gap-1 shrink-0">
                  {file.labels?.map((lb) => (
                    <Tag key={lb} color="blue" className="!m-0 text-[10px]">
                      {lb}
                    </Tag>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
};
