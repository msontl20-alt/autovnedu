import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Settings, Users, CheckCircle2, AlertCircle, Info, Download, Zap } from 'lucide-react';

const criteriaMapping: Record<string, string[]> = {
  'Tự chủ và tự học': ['tự chủ', 'tự học'],
  'Giao tiếp và hợp tác': ['giao tiếp', 'hợp tác'],
  'Giải quyết vấn đề': ['giải quyết vấn đề', 'gqvđ', 'sáng tạo'],
  'Ngôn ngữ': ['ngôn ngữ'],
  'Tính toán': ['tính toán'],
  'Khoa học': ['khoa học'],
  'Thẩm mĩ': ['thẩm mĩ', 'thẩm mỹ'],
  'Thể chất': ['thể chất'],
  'Công nghệ': ['công nghệ'],
  'Tin học': ['tin học']
};

const categoryMap: Record<string, string> = {
  'Tự chủ và tự học': 'chung',
  'Giao tiếp và hợp tác': 'chung',
  'Giải quyết vấn đề': 'chung',
  'Ngôn ngữ': 'dacThu',
  'Tính toán': 'dacThu',
  'Khoa học': 'dacThu',
  'Thẩm mĩ': 'dacThu',
  'Thể chất': 'dacThu',
  'Công nghệ': 'dacThu',
  'Tin học': 'dacThu',
};

const levelMapping: Record<string, string> = {
  'T': 'Tốt', 'TỐT': 'Tốt', 'HTT': 'Tốt',
  'H': 'Đạt', 'Đ': 'Đạt', 'ĐẠT': 'Đạt',
  'C': 'Cần cố gắng', 'CHT': 'Cần cố gắng', 'CẦN CỐ GẮNG': 'Cần cố gắng'
};

function parseCSVRow(text: string) {
  let ret = [''], i = 0, s = true;
  for (let l = text.length; i < l; i++) {
    let c = text[i];
    if (c === '"') { s = !s; }
    else if (c === ',' && s) { ret.push(''); }
    else { ret[ret.length - 1] += c; }
  }
  return ret.map(val => val.replace(/^"|"$/g, '').trim());
}

function generateDefaultCommentBank(): string {
  return `Năng lực/Phẩm chất,Mức,Nhận xét
Tự chủ và tự học,Tốt,"Có ý thức tự giác, chủ động trong học tập."
Tự chủ và tự học,Tốt,"Biết tự học, tự hoàn thành tốt nhiệm vụ được giao."
Tự chủ và tự học,Tốt,"Chủ động tìm tòi, tích cực trao đổi trong học tập."
Tự chủ và tự học,Tốt,"Biết tự điều chỉnh cách học để đạt kết quả tốt."
Tự chủ và tự học,Đạt,"Có ý thức tự học, hoàn thành nhiệm vụ học tập."
Tự chủ và tự học,Đạt,"Biết chuẩn bị bài và thực hiện nhiệm vụ theo hướng dẫn."
Tự chủ và tự học,Đạt,"Cần chủ động hơn trong việc tự học và ôn tập."
Tự chủ và tự học,Cần cố gắng,"Chưa chủ động trong học tập, cần được hướng dẫn thường xuyên."
Tự chủ và tự học,Cần cố gắng,"Chưa tự giác hoàn thành nhiệm vụ, cần cố gắng hơn."
Giao tiếp và hợp tác,Tốt,"Giao tiếp tự tin, biết lắng nghe và hợp tác tốt với bạn."
Giao tiếp và hợp tác,Tốt,"Tích cực trao đổi, chia sẻ ý kiến trong nhóm."
Giao tiếp và hợp tác,Tốt,"Biết phối hợp và hỗ trợ bạn hoàn thành nhiệm vụ."
Giao tiếp và hợp tác,Tốt,"Có khả năng trình bày ý kiến rõ ràng, tự tin."
Giao tiếp và hợp tác,Đạt,"Biết trao đổi và hợp tác với bạn trong học tập."
Giao tiếp và hợp tác,Đạt,"Có ý thức lắng nghe, thực hiện nhiệm vụ nhóm."
Giao tiếp và hợp tác,Đạt,"Cần mạnh dạn hơn khi trình bày ý kiến."
Giao tiếp và hợp tác,Cần cố gắng,"Còn hạn chế trong giao tiếp và hợp tác với bạn."
Giao tiếp và hợp tác,Cần cố gắng,"Chưa tích cực tham gia hoạt động nhóm, cần được hỗ trợ."
Giải quyết vấn đề,Tốt,"Biết phát hiện và giải quyết tốt các vấn đề trong học tập."
Giải quyết vấn đề,Tốt,"Có tư duy sáng tạo, biết vận dụng kiến thức vào thực tế."
Giải quyết vấn đề,Tốt,"Chủ động tìm cách giải quyết nhiệm vụ học tập."
Giải quyết vấn đề,Tốt,"Biết đề xuất ý tưởng mới trong các hoạt động học tập."
Giải quyết vấn đề,Đạt,"Giải quyết được các nhiệm vụ học tập theo yêu cầu."
Giải quyết vấn đề,Đạt,"Biết vận dụng kiến thức đã học để giải quyết vấn đề đơn giản."
Giải quyết vấn đề,Đạt,"Cần mạnh dạn hơn trong việc đề xuất ý tưởng."
Giải quyết vấn đề,Cần cố gắng,"Còn lúng túng khi giải quyết nhiệm vụ học tập."
Giải quyết vấn đề,Cần cố gắng,"Chưa biết vận dụng kiến thức, cần được hướng dẫn thêm."
Ngôn ngữ,Tốt,"Sử dụng ngôn ngữ tốt, diễn đạt rõ ràng, tự tin."
Ngôn ngữ,Tốt,"Đọc hiểu tốt, biết trình bày và trao đổi ý kiến."
Ngôn ngữ,Tốt,"Có vốn từ phong phú, diễn đạt mạch lạc."
Ngôn ngữ,Đạt,"Biết sử dụng ngôn ngữ để trao đổi và học tập."
Ngôn ngữ,Đạt,"Diễn đạt được ý kiến, cần rèn thêm cách trình bày."
Ngôn ngữ,Đạt,"Đọc, viết và giao tiếp cơ bản đáp ứng yêu cầu."
Ngôn ngữ,Cần cố gắng,"Diễn đạt còn hạn chế, cần rèn luyện thêm."
Ngôn ngữ,Cần cố gắng,"Cần tích cực luyện đọc, viết và giao tiếp."
Tính toán,Tốt,"Có khả năng tính toán tốt, vận dụng linh hoạt kiến thức."
Tính toán,Tốt,"Tư duy toán học tốt, giải quyết vấn đề nhanh và chính xác."
Tính toán,Tốt,"Biết vận dụng kiến thức toán học vào thực tế."
Tính toán,Đạt,"Thực hiện được các phép tính và nhiệm vụ toán học cơ bản."
Tính toán,Đạt,"Nắm được kiến thức toán học, cần rèn thêm tính chính xác."
Tính toán,Đạt,"Biết vận dụng kiến thức đã học để giải toán đơn giản."
Tính toán,Cần cố gắng,"Kĩ năng tính toán còn hạn chế, cần luyện tập thêm."
Tính toán,Cần cố gắng,"Chưa nắm chắc kiến thức toán học cơ bản."
Khoa học,Tốt,"Tích cực tìm hiểu, khám phá thế giới tự nhiên."
Khoa học,Tốt,"Biết quan sát, phân tích và vận dụng kiến thức khoa học."
Khoa học,Đạt,"Biết tìm hiểu và giải thích một số hiện tượng tự nhiên."
Khoa học,Đạt,"Hoàn thành các nhiệm vụ tìm hiểu khoa học."
Khoa học,Cần cố gắng,"Cần tích cực quan sát và tìm hiểu các hiện tượng tự nhiên."
Công nghệ,Tốt,"Sử dụng tốt các sản phẩm công nghệ trong học tập và cuộc sống."
Công nghệ,Tốt,"Có khả năng thực hành, vận dụng kiến thức công nghệ tốt."
Công nghệ,Đạt,"Biết sử dụng một số sản phẩm công nghệ theo hướng dẫn."
Công nghệ,Đạt,"Thực hiện được các yêu cầu thực hành cơ bản."
Công nghệ,Cần cố gắng,"Cần được hướng dẫn thêm khi thực hiện các hoạt động công nghệ."
Tin học,Tốt,"Sử dụng máy tính thành thạo, tích cực và sáng tạo trong học tập."
Tin học,Tốt,"Thực hiện tốt các thao tác, biết vận dụng kiến thức tin học."
Tin học,Tốt,"Có ý thức bảo vệ thông tin cá nhân và sử dụng Internet an toàn."
Tin học,Đạt,"Thực hiện được các thao tác tin học cơ bản."
Tin học,Đạt,"Biết sử dụng máy tính để hoàn thành nhiệm vụ học tập."
Tin học,Đạt,"Có ý thức thực hiện các quy tắc an toàn khi sử dụng máy tính."
Tin học,Cần cố gắng,"Thao tác máy tính còn chậm, cần thực hành thêm."
Tin học,Cần cố gắng,"Chưa thực hiện thành thạo các yêu cầu thực hành."
Thẩm mĩ,Tốt,"Có óc thẩm mĩ, sáng tạo trong các hoạt động nghệ thuật."
Thẩm mĩ,Tốt,"Biết cảm nhận và thể hiện cái đẹp qua sản phẩm học tập."
Thẩm mĩ,Đạt,"Biết thể hiện cảm xúc và ý tưởng qua các hoạt động nghệ thuật."
Thẩm mĩ,Đạt,"Hoàn thành các sản phẩm theo yêu cầu."
Thẩm mĩ,Cần cố gắng,"Cần mạnh dạn thể hiện ý tưởng và sáng tạo trong hoạt động nghệ thuật."
Thể chất,Tốt,"Tích cực rèn luyện, thực hiện tốt các vận động."
Thể chất,Tốt,"Có ý thức giữ gìn vệ sinh và chăm sóc sức khỏe."
Thể chất,Đạt,"Thực hiện được các vận động cơ bản theo yêu cầu."
Thể chất,Đạt,"Có ý thức tham gia luyện tập thể dục thể thao."
Thể chất,Cần cố gắng,"Cần tích cực luyện tập để nâng cao thể lực."`;
}

const defaultCommentBank = generateDefaultCommentBank();

function CompetencyApp() {
  const [activeTab, setActiveTab] = useState<'generator' | 'settings'>('generator');
  const [commentBankText, setCommentBankText] = useState(defaultCommentBank);
  const [parsedBank, setParsedBank] = useState<Record<string, Record<string, string[]>>>({});
  const [students, setStudents] = useState<any[]>([]);
  const [fileName, setFileName] = useState('');
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
  const [gradeBlock, setGradeBlock] = useState<'k12' | 'k345'>('k12');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const lines = commentBankText.split('\n');
    const bank: Record<string, Record<string, string[]>> = {};
    Object.keys(criteriaMapping).forEach(c => { bank[c] = {}; });

    lines.slice(1).forEach(line => {
      if (!line.trim()) return;
      const [criteria, level, ...commentParts] = parseCSVRow(line);
      let comment = commentParts.join(',').replace(/^"|"$/g, '').trim();
      
      if (comment && comment.length > 0) {
        if (comment === comment.toUpperCase()) {
          comment = comment.charAt(0).toUpperCase() + comment.slice(1).toLowerCase();
        } else {
          comment = comment.charAt(0).toUpperCase() + comment.slice(1);
        }
      }
      
      if (criteria && level && bank[criteria]) {
        if (!bank[criteria][level]) {
          bank[criteria][level] = [];
        }
        bank[criteria][level].push(comment);
      }
    });
    setParsedBank(bank);
  }, [commentBankText]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setStudents([]);
    setStatusMsg({ text: 'Đang tải và phân tích dữ liệu...', type: 'info' });
    
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: "", raw: false }) as any[][];
        processDataRows(rows);
      } catch (error) {
        setStatusMsg({ text: "Lỗi khi đọc nội dung file.", type: 'error' });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const processDataRows = (rows: any[][]) => {
    if (rows.length === 0) {
      setStatusMsg({ text: "File rỗng.", type: 'error' });
      return;
    }

    let colIndices = { name: -1, studentId: -1, comment: -1 };
    let foundCriteriaCols: Record<string, number> = {};
    let dataStartIndex = -1;

    for (let i = 0; i < Math.min(rows.length, 20); i++) {
      const cols = rows[i].map(c => String(c).toLowerCase().trim());
      
      cols.forEach((colStr, index) => {
        if (colStr.includes('họ và tên') || colStr.includes('họ tên') || colStr === 'tên học sinh') colIndices.name = index;
        if (colStr.includes('mã học sinh') || colStr.includes('mã hs') || colStr.includes('mã định danh')) colIndices.studentId = index;
        if (colStr.includes('nhận xét') || colStr === 'n.xét' || colStr === 'nxét' || colStr.includes('nhan xet')) colIndices.comment = index;

        Object.keys(criteriaMapping).forEach(mainCriteria => {
          const keywords = criteriaMapping[mainCriteria];
          if (keywords.some(kw => colStr.includes(kw))) {
            foundCriteriaCols[mainCriteria] = index;
          }
        });
      });

      if (cols.length > 0 && String(cols[0]).trim() !== '' && /^\d+$/.test(String(cols[0]).trim())) {
        if (dataStartIndex === -1) dataStartIndex = i;
      }
    }

    if (colIndices.name === -1 || Object.keys(foundCriteriaCols).length === 0) {
      setStatusMsg({ text: "Không tìm thấy cột Họ Tên hoặc các cột Năng lực/Phẩm chất. Vui lòng kiểm tra file.", type: 'error' });
      return;
    }

    const results = [];
    const startIdx = dataStartIndex !== -1 ? dataStartIndex : 10;

    for (let i = startIdx; i < rows.length; i++) {
      const row = rows[i];
      if (row.length <= colIndices.name || !row[colIndices.name]) continue;

      const name = String(row[colIndices.name]).trim();
      if (!name || name.toLowerCase().includes('tổng số') || name.toLowerCase().includes('trung bình')) continue;
      
      const studentId = colIndices.studentId !== -1 ? String(row[colIndices.studentId]).trim() : '';
      const importedComment = colIndices.comment !== -1 && row[colIndices.comment] ? String(row[colIndices.comment]).trim() : '';

      const originalGrades: Record<string, string> = {};
      const individualComments: Record<string, string> = {}; 
      const studentIndex = results.length; 
      
      Object.keys(foundCriteriaCols).forEach(criteria => {
        const colIdx = foundCriteriaCols[criteria];
        let rawGrade = row[colIdx] ? String(row[colIdx]).trim() : '';
        let gradeStr = rawGrade.toUpperCase();
        originalGrades[criteria] = gradeStr;
        const level = levelMapping[gradeStr] || gradeStr;
        
        const possibleComments = parsedBank[criteria] && parsedBank[criteria][level];
        if (possibleComments && possibleComments.length > 0) {
          individualComments[criteria] = possibleComments[studentIndex % possibleComments.length];
        } else {
          let fallback = rawGrade;
          if (fallback && fallback.length > 0) {
            if (fallback === fallback.toUpperCase()) {
              fallback = fallback.charAt(0).toUpperCase() + fallback.slice(1).toLowerCase();
            } else {
              fallback = fallback.charAt(0).toUpperCase() + fallback.slice(1);
            }
          }
          individualComments[criteria] = fallback;
        }
      });

      const comments = generateGroupedComments(individualComments);
      if (importedComment) {
        comments.chung = importedComment;
      }

      results.push({
        id: `std_${i}`,
        studentId,
        name,
        originalGrades,
        individualComments,
        comments
      });
    }

    setStudents(results);
    setStatusMsg({ text: `Xử lý thành công! Đã quy chuẩn và đa dạng hoá lời nhận xét cho ${results.length} học sinh.`, type: 'success' });
  };

  const generateGroupedComments = (individualComments: Record<string, string>) => {
    let grouped: Record<string, string[]> = { chung: [], dacThu: [], phamChat: [] };
    
    Object.keys(individualComments).forEach(criteria => {
      const comment = individualComments[criteria];
      const cat = categoryMap[criteria];
      
      if (gradeBlock === 'k12' && (criteria === 'Công nghệ' || criteria === 'Tin học')) return;

      if (cat && comment && comment.length > 2) {
        grouped[cat].push(comment);
      }
    });

    const formatString = (arr: string[]) => {
      if (arr.length === 0) return "";
      let str = arr.join(' ');
      return str.charAt(0).toUpperCase() + str.slice(1);
    };

    return {
      chung: formatString(grouped.chung),
      dacThu: formatString(grouped.dacThu),
      phamChat: formatString(grouped.phamChat)
    };
  };

  const exportToStandardTemplateExcel = async () => {
    if (students.length === 0) return;
    try {
      const wsData = [
        ["STT", "Mã học sinh", "Họ và tên", "", "Nhận xét", "XL GK1"]
      ];

      students.forEach((std, idx) => {
        const nameParts = (std.name || "").trim().split(/\s+/);
        const ten = nameParts.pop() || "";
        const ho = nameParts.join(" ");
        wsData.push([
          idx + 1,
          std.studentId || "",
          ho,
          ten,
          std.comments.chung || "",
          ""
        ]);
      });

      const worksheet = XLSX.utils.aoa_to_sheet(wsData);
      worksheet['!cols'] = [
        { wch: 5 }, { wch: 15 }, { wch: 20 }, { wch: 20 }, { wch: 60 }, { wch: 10 }
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Tong_Hop");

      const outFileName = gradeBlock === 'k12' ? "Ket_Qua_Nhan_Xet_Khoi_1_2.xlsx" : "Ket_Qua_Nhan_Xet_Khoi_3_4_5.xlsx";
      XLSX.writeFile(workbook, outFileName);
    } catch (error: any) {
      alert("Lỗi xuất file: " + error.message);
    }
  };

  const fillVnEduForm = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          func: (studentsData) => {
            console.log('AutoComment: Điền form VnEdu', studentsData);
            // TODO: Implement actual form filling logic for VnEdu page
            alert('Tính năng điền form VnEdu đang phát triển. Dữ liệu đã sẵn sàng: ' + studentsData.length + ' học sinh');
          },
          args: [students]
        });
      }
    });
  };

  return (
    <div className="flex flex-col bg-slate-50 font-sans text-slate-800" style={{ fontFamily: "'Inter', 'Roboto', sans-serif", minWidth: 380 }}>
      <div className="bg-indigo-600 p-4 text-white relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-indigo-200" />
            AutoComment VnEdu
          </h2>
          <p className="mt-1 text-indigo-100 text-xs">
            Tự động hóa lời phê năng lực & phẩm chất
          </p>
        </div>
      </div>

      <div className="flex border-b border-slate-200 bg-white">
        <button 
          className={`flex-1 py-2 px-3 font-medium text-sm transition-colors flex items-center justify-center gap-1 ${activeTab === 'generator' ? 'bg-white text-indigo-700 border-b-2 border-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
          onClick={() => setActiveTab('generator')}
        >
          <Users className="w-4 h-4" />
          Tạo Nhận Xét
        </button>
        <button 
          className={`flex-1 py-2 px-3 font-medium text-sm transition-colors flex items-center justify-center gap-1 ${activeTab === 'settings' ? 'bg-white text-indigo-700 border-b-2 border-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings className="w-4 h-4" />
          Cài đặt
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {activeTab === 'generator' && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <label className="block text-sm font-medium text-slate-700 mb-2 flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Tải file Excel điểm (STT, Mã HS, Họ tên, các cột năng lực)
              </label>
              <input
                type="file"
                ref={fileInputRef}
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
              {fileName && <p className="mt-2 text-xs text-slate-500">Đã chọn: {fileName}</p>}
            </div>

            {statusMsg.text && (
              <div className={`p-3 rounded-lg text-sm flex items-center gap-2 ${statusMsg.type === 'success' ? 'bg-green-50 text-green-800' : statusMsg.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-blue-50 text-blue-800'}`}>
                {statusMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
                {statusMsg.type === 'error' && <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                {statusMsg.type === 'info' && <Info className="w-4 h-4 flex-shrink-0" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Khối lớp
                </label>
                <div className="flex gap-2">
                  <label className={`flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded ${gradeBlock === 'k12' ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <input type="radio" name="gradeBlock" value="k12" checked={gradeBlock === 'k12'} onChange={() => setGradeBlock('k12')} className="sr-only" />
                    Khối 1-2
                  </label>
                  <label className={`flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded ${gradeBlock === 'k345' ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <input type="radio" name="gradeBlock" value="k345" checked={gradeBlock === 'k345'} onChange={() => setGradeBlock('k345')} className="sr-only" />
                    Khối 3-5
                  </label>
                </div>
              </div>
            </div>

            {students.length > 0 && (
              <div className="bg-white rounded-lg border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Kết quả ({students.length} học sinh)
                  </h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={fillVnEduForm}
                      className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <Zap className="w-4 h-4" />
                      Điền VnEdu
                    </button>
                    <button 
                      onClick={exportToStandardTemplateExcel}
                      className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Xuất Excel
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto max-h-80">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50">
                        <th className="border border-slate-200 px-2 py-1 text-left">STT</th>
                        <th className="border border-slate-200 px-2 py-1 text-left">Mã HS</th>
                        <th className="border border-slate-200 px-2 py-1 text-left">Họ tên</th>
                        <th className="border border-slate-200 px-2 py-1 text-left">Nhận xét chung</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.slice(0, 20).map((std, idx) => (
                        <tr key={std.id} className="hover:bg-slate-50">
                          <td className="border border-slate-200 px-2 py-1">{idx + 1}</td>
                          <td className="border border-slate-200 px-2 py-1 font-mono">{std.studentId}</td>
                          <td className="border border-slate-200 px-2 py-1">{std.name}</td>
                          <td className="border border-slate-200 px-2 py-1 max-w-xs truncate" title={std.comments.chung}>{std.comments.chung}</td>
                        </tr>
                      ))}
                      {students.length > 20 && (
                        <tr>
                          <td colSpan={4} className="border border-slate-200 px-2 py-2 text-center text-slate-500 text-xs">
                            ... và {students.length - 20} học sinh khác
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Ngân hàng nhận xét (CSV)
              </h3>
              <p className="text-xs text-slate-500 mb-2">Định dạng: Năng lực/Phẩm chất,Mức,Nhận xét. Mức: Tốt / Đạt / Cần cố gắng</p>
              <textarea
                value={commentBankText}
                onChange={(e) => setCommentBankText(e.target.value)}
                className="w-full h-64 text-xs p-2 border border-slate-300 rounded font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                spellCheck={false}
              />
              <div className="mt-2 flex gap-2">
                <button 
                  onClick={() => setCommentBankText(defaultCommentBank)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded hover:bg-slate-200"
                >
                  Khôi phục mặc định
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
                <Info className="w-5 h-5" />
                Hướng dẫn sử dụng
              </h3>
              <ol className="text-xs text-slate-600 space-y-1 list-decimal list-inside">
                <li>Tải file Excel điểm từ VnEdu (có cột STT, Mã HS, Họ tên, các cột năng lực)</li>
                <li>Kéo thả hoặc chọn file vào khu vực tải lên</li>
                <li>Chọn khối lớp phù hợp (1-2 hoặc 3-5)</li>
                <li>Kiểm tra kết quả, sửa nếu cần</li>
                <li>Nhấn "Xuất Excel" để lấy file mẫu VnEdu (6 cột)</li>
                <li>Nhấn "Điền VnEdu" để tự động điền vào trang web (đang phát triển)</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 text-center">
        AutoComment VnEdu v1.0.0 - Phiên bản Extension
      </div>
    </div>
  );
}

export default CompetencyApp;