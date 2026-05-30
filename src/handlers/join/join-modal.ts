import { CustomId } from "@/utils/custom-id";

function y1EnrollYear() {
  const now = new Date();
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return String(year % 100).padStart(2, "0");
}

export function joinModal() {
  return {
    type: 9,
    data: {
      title: "Farmers参加申請",
      custom_id: CustomId.encode("fm-join-req", {}),
      components: [
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "student_id",
              label: "学籍番号",
              style: 1,
              required: true,
              min_length: 8,
              max_length: 8,
              placeholder: `例：${y1EnrollYear()}211XXX`,
            },
          ],
        },
        {
          type: 1,
          components: [
            {
              type: 4,
              custom_id: "name",
              label: "名前",
              style: 1,
              required: true,
              placeholder: "例：田中太郎",
            },
          ],
        },
      ],
    },
  };
}
