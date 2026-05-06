/* ======================================================
   English Quest - components/data.js
   レッスンデータ管理 (GAS連携 + フォールバック)
   ====================================================== */

const DataStore = (() => {
  // Google Apps Script Web App のURL
  // （デプロイ後にここを書き換えてください。空文字の場合はフォールバックデータを使用します）
  const SHEET_API_URL = 'https://script.google.com/macros/s/AKfycbzgGv4PftIZXLG3lfweVrf_2XqepgKaAuGggQ_6OKWbyOMqdKSpH8NRnv389tM2w0KY/exec';

  // フォールバックデータ（CSVから抽出した初期データ）
  const FALLBACK_LESSONS = [
    {
      id: "lesson-0",
      title: "Review Lesson",
      icon: "🔄",
      parts: [
        {
          id: "lesson-0-part1",
          title: "Part 1",
          page: 7,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/rl/rl-1.html",
          grammarTopics: [
            { title: "「～しなければならない」「～しなくてもよい」", videoUrl: "https://www.videog.jp/player/ZGAn828eJKHd" },
            { title: "「～すべきだ」「～すべきではない」", videoUrl: "https://www.videog.jp/player/OzmralYuzx_y" },
            { title: "予定や計画を述べる", videoUrl: "https://www.videog.jp/player/kz92PN3o0sIQ" }
          ],
          readingText: "We are going to cycle down the Shimanami Kaido. We're going to enjoy fantastic views! There are so many islands along the Shimanami Kaido. We will ride across six islands. On the last island, there is an interesting museum. We can learn about the Murakami Kaizoku there. What's kaizoku? It means \"pirates.\" But the Murakami Kaizoku were different from Caribbean pirates. They protected people from the dangers of the sea. Sounds interesting. I'd like to go there!"
        },
        {
          id: "lesson-0-part2",
          title: "Part 2",
          page: 9,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/rl/rl-2.html",
          grammarTopics: [
            { title: "予想を述べる「～だろう」", videoUrl: "https://www.videog.jp/player/O99IaAlEo8BA" },
            { title: "「～に・・・がいる／ある」", videoUrl: "https://www.videog.jp/player/SQrH_SFUG_Ce" },
            { title: "「～に・・・がいますか？／ありますか？」", videoUrl: "https://www.videog.jp/player/csGoGheqcZov" }
          ],
          readingText: "Matsuyama is famous for haiku, right? Yes, it is. Look, that is a haiku postbox. Anyone can make a haiku and put it in that box. Wow, we should do that. Do we have to write a haiku in Japanese? No. You can write in any language. OK! Oh, what is that? That's a stone haiku tablet. We can see those tablets everywhere. How many tablets are there in this town? There are more than 1,800. That's impressive!"
        }
      ]
    },
    {
      id: "lesson-1",
      title: "Lesson 1 Assistance Dogs",
      icon: "🐕‍🦺",
      parts: [
        {
          id: "lesson-1-part1",
          title: "Part 1",
          page: 13,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/lesson1/l1-2.html",
          grammarTopics: [
            { title: "○→ ヒト モノ", videoUrl: "https://www.videog.jp/player/QPIMSbt6iYZp" }
          ],
          readingText: "My father gave me this book. It's about assistance dogs. What kind of dog is in that photo? It's a guide dog. It helps visually impaired people. How does it help them? Through a harness. A harness? Yes. The guide dog can send its owner messages through a harness. For example, it can say, \"There is a corner here,\" and \"There is an obstacle in front of you.\" I see. The guide dog uses its harness for communication. That's right."
        },
        {
          id: "lesson-1-part2",
          title: "Part 2",
          page: 15,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/lesson1/l1-3.html",
          grammarTopics: [
            { title: "○think (that)○→", videoUrl: "https://www.videog.jp/player/ld4OEsXV5aWn" }
          ],
          readingText: "In 1939, the first guide dogs came to Japan from Germany. Today, there are about nine hundred guide dogs in Japan. However, about three thousand people need them. There aren't enough guide dogs. Why not? They live with puppy walkers for about a year. Then they go through some training. Although it takes time, some of them won't work as guide dogs. I see. I hope that more people in need will be able to have guide dogs. I hope so, too. But I don't think many people know about this fact."
        },
        {
          id: "lesson-1-part3",
          title: "Part 3",
          page: 17,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/lesson1/l1-4.html",
          grammarTopics: [
            { title: "○am glad (that) ○→", videoUrl: "https://www.videog.jp/player/iSWkvAq40uN2" }
          ],
          readingText: "Hi Hanna, How are you? I'm great! This afternoon I learned about hearing dogs. They help hearing impaired people. For example, the dog hears the doorbell. Then it touches its owner and leads its owner to the door. I was at a restaurant yesterday. A man with a dog came in, and the staff stopped him. She thought it was a pet. However, she noticed the dog's jacket. Then she took the man to the table. I was happy he was able to have a nice lunch. I hope people know more about dogs at work. Keep in touch! Best, Aya"
        }
      ]
    },
    {
      id: "lesson-2",
      title: "Lesson 2 Energy Sources for Our Future",
      icon: "⚡",
      parts: [
        {
          id: "lesson-2-part1",
          title: "Part 1",
          page: 24,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/lesson2/l2-2.html",
          grammarTopics: [
            { title: "ある動作が行われる「時」を述べる", videoUrl: "https://www.videog.jp/player/SwdaW2WODENn" }
          ],
          readingText: "Ms. King: Did you choose your research theme, Mei? Mei: Not yet. Now we're looking at a graph of the average global temperature. Kenta: The graph shows that it is rising. Ms. King: Was Japan this hot in summer when you were little? Kenta: I'm not sure. But now, I feel like summer is really hot! Mei: I agree. Global warming is causing many problems all over the world. Kenta: So what causes global warming in the first place? Mei: Let's find out about that!"
        },
        {
          id: "lesson-2-part2",
          title: "Part 2",
          page: 26,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/lesson2/l2-3.html",
          grammarTopics: [
            { title: "条件を述べる、理由を述べる", videoUrl: "https://www.videog.jp/player/DsP9B7XChfYp" }
          ],
          readingText: "Mei: Global warming is a very serious problem today. Kenta: The sea level is rising because the ice on the earth is melting. Some islands may disappear in the near future. That also affects animals and plants in the sea. Mei: So, why are temperatures around the world rising? Kenta will explain. Kenta: Look at this illustration. They're going up because some greenhouse gases trap heat from the sun. They act like a greenhouse. Mei: The temperature will not rise so sharply if greenhouse gases decrease. We need to reduce the emission of these gases."
        },
        {
          id: "lesson-2-part3",
          title: "Part 3",
          page: 28,
          textbookUrl: "https://www.kyoiku-shuppan.co.jp/ml-jh25/eigo/2nen/lesson2/l2-4.html",
          grammarTopics: [
            { title: "過去のある時点でしていることを述べる", videoUrl: "https://www.videog.jp/player/x6dXG9pyyDtE" }
          ],
          readingText: "Bob: We use electricity every day. We get a lot of electricity from fossil fuels. However, they pollute the air and water. Aya: Now we are using renewable energy, too. For instance, we get energy from wind, water, sunlight, and so on. It doesn't cause pollution. Bob: We found some interesting data when we were looking for information about renewable energy. Aya: Look at this graph. In Denmark, they got more than half of the country's electricity from wind and solar power in 2021. Bob: Also, they don't use nuclear energy at all. Aya: Now let's look at the graph for Japan. What do you notice?"
        }
      ]
    },
    {
      id: "lesson-3",
      title: "Lesson 3 Design Makes Change",
      icon: "🎨",
      parts: [
        {
          id: "lesson-3-part1",
          title: "Part 1",
          page: 34,
          textbookUrl: null,
          grammarTopics: []
        },
        {
          id: "lesson-3-part2",
          title: "Part 2",
          page: 36,
          textbookUrl: null,
          grammarTopics: []
        },
        {
          id: "lesson-3-part3",
          title: "Part 3",
          page: 38,
          textbookUrl: null,
          grammarTopics: []
        }
      ]
    }
  ];

  let cachedData = null;

  async function loadLessons() {
    if (cachedData) return cachedData;

    if (SHEET_API_URL) {
      try {
        const res = await fetch(SHEET_API_URL);
        const data = await res.json();
        if (data.success && data.lessons && data.lessons.length > 0) {
          cachedData = data.lessons;
          return cachedData;
        }
      } catch (err) {
        console.error("Failed to fetch data from GAS:", err);
      }
    }

    cachedData = FALLBACK_LESSONS;
    return cachedData;
  }

  function getLessonById(id) {
    if (!cachedData) return null;
    return cachedData.find(l => l.id === id) || null;
  }

  function getApiUrl() {
    return SHEET_API_URL;
  }

  return { loadLessons, getLessonById, getApiUrl };
})();
