import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileDown, Settings, Users, CheckCircle2, AlertCircle, Info, Pencil, X, Save } from 'lucide-react';

import defaultCommentBank from './defaultCommentBank';

const criteriaMapping: Record<string, string[]> = {
  'Yêu nước': ['yêu nước'],
  'Nhân ái': ['nhân ái'],
  'Chăm chỉ': ['chăm chỉ'],
  'Trung thực': ['trung thực'],
  'Trách nhiệm': ['trách nhiệm'],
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
  'Yêu nước': 'phamChat',
  'Nhân ái': 'phamChat',
  'Chăm chỉ': 'phamChat',
  'Trung thực': 'phamChat',
  'Trách nhiệm': 'phamChat'
};

const levelMapping: Record<string, string> = {
  'T': 'Tốt',
  'Đ': 'Đạt',
  'C': 'Cần cố gắng',
  'TỐT': 'Tốt',
  'ĐẠT': 'Đạt',
  'CẦN CỐ GẮNG': 'Cần cố gắng',
  'HTT': 'Tốt',
  'H': 'Đạt',
  'CHT': 'Cần cố gắng'
};

function parseCSVRow(text: string) {
  let ret = [''], i = 0, s = true;
  for (let l = text.length; i < l; i++) {
    let c = text[i];
    if (c === '"') {
      s = !s;
    } else if (c === ',' && s) {
      ret.push('');
    } else {
      ret[ret.length - 1] += c;
    }
  }
  return ret.map(val => val.replace(/^"|"$/g, '').trim());
}

export default function CompetencyApp() {
  const [activeTab, setActiveTab] = useState('generator');
  const [commentBankText, setCommentBankText] = useState(defaultCommentBank);
  const [parsedBank, setParsedBank] = useState<Record<string, Record<string, string[]>>>({});
  const [students, setStudents] = useState<any[]>([]);
  const [fileName, setFileName] = useState('');
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
  const [gradeBlock, setGradeBlock] = useState('k12'); 
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingStudent, setEditingStudent] = useState<any>(null);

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

  const openEditModal = (student: any) => {
    setEditingStudent(JSON.parse(JSON.stringify(student)));
  };

  const closeEditModal = () => {
    setEditingStudent(null);
  };

  const handleEditIndividualComment = (criteria: string, value: string) => {
    setEditingStudent((prev: any) => {
      const updatedIndividual = { ...prev.individualComments, [criteria]: value };
      return {
        ...prev,
        individualComments: updatedIndividual
      };
    });
  };

  const handleEditGroupedComment = (cat: string, value: string) => {
    setEditingStudent((prev: any) => ({
      ...prev,
      comments: { ...prev.comments, [cat]: value }
    }));
  };

  const regenerateGroupedForEditingStudent = () => {
    if (!editingStudent) return;
    const newGrouped = generateGroupedComments(editingStudent.individualComments);
    setEditingStudent((prev: any) => ({
      ...prev,
      comments: newGrouped
    }));
  };

  const saveEditedStudent = () => {
    setStudents(prevStudents => 
      prevStudents.map(std => std.id === editingStudent.id ? editingStudent : std)
    );
    closeEditModal();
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

  return (
    <div className="flex flex-col flex-grow bg-slate-50 font-sans text-slate-800" style={{ fontFamily: "'Inter', 'Roboto', sans-serif" }}>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative flex flex-col flex-grow">
        
        {/* Header (Secondary) */}
        <div className="bg-indigo-600 p-6 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-indigo-200" />
              Nhận xét Năng lực & Phẩm chất
            </h2>
            <p className="mt-1 text-indigo-100 text-xs">
              Tự động hóa lời phê năng lực chung, năng lực đặc thù và phẩm chất từ bảng điểm Excel.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button 
            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors ${activeTab === 'generator' ? 'bg-white text-indigo-700 border-b-2 border-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('generator')}
          >
            <Users className="w-4 h-4" />
            Tạo Nhận Xét & Xuất File
          </button>
          <button 
            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors ${activeTab === 'settings' ? 'bg-white text-indigo-700 border-b-2 border-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}
            onClick={() => setActiveTab('settings')}
          >
            <Settings className="w-4 h-4" />
            Cấu hình Ngân hàng câu
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-grow overflow-auto">
          
          {/* TAB 1: GENERATOR */}
          {activeTab === 'generator' && (
            <div className="space-y-6">
              
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-5 flex flex-col items-start">
                <h3 className="font-semibold text-blue-800 mb-4 flex items-center gap-2">
                  <Info className="w-5 h-5" /> Bước 1: Chọn Khối lớp & Tải lên bảng điểm
                </h3>
                
                {/* LỰA CHỌN KHỐI LỚP */}
                <div className="bg-white p-4 rounded-md border border-slate-200 w-full mb-5 flex flex-col sm:flex-row gap-6 shadow-sm">
                  <label className={`flex items-center gap-3 cursor-pointer p-2 rounded ${gradeBlock === 'k12' ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <input 
                      type="radio" 
                      name="gradeBlock" 
                      value="k12" 
                      checked={gradeBlock === 'k12'} 
                      onChange={() => setGradeBlock('k12')}
                      className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    Khối 1, 2 (Mẫu 20 Cột)
                  </label>
                  <label className={`flex items-center gap-3 cursor-pointer p-2 rounded ${gradeBlock === 'k345' ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                    <input 
                      type="radio" 
                      name="gradeBlock" 
                      value="k345" 
                      checked={gradeBlock === 'k345'} 
                      onChange={() => setGradeBlock('k345')}
                      className="w-5 h-5 text-blue-600 focus:ring-blue-500"
                    />
                    Khối 3, 4, 5 (Có Công nghệ, Tin học)
                  </label>
                </div>

                <div className="flex items-start gap-2 text-sm text-indigo-700 mb-4 bg-white p-3 rounded shadow-sm border border-indigo-100 w-full">
                  <Info className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                  <p><b>Lưu ý:</b> Phần mềm sẽ tự động chọn câu nhận xét khác nhau cho cùng một mức đánh giá để tránh trùng lặp 100%.</p>
                </div>
                
                <input 
                  type="file" 
                  accept=".xlsx, .xls, .csv" 
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-md font-medium text-sm flex items-center gap-2 transition-colors shadow-sm"
                >
                  <Upload className="w-5 h-5" />
                  Chọn File Bảng Điểm Tải Lên
                </button>
                
                {statusMsg.text && (
                  <div className={`mt-4 p-3 rounded-md text-sm font-medium flex items-center gap-2 w-full ${statusMsg.type === 'success' ? 'bg-green-100 text-green-700 border border-green-200' : statusMsg.type === 'info' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
                    {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                    {statusMsg.text}
                  </div>
                )}
              </div>

              {students.length > 0 && (
                <div className="border border-slate-300 rounded-lg overflow-hidden bg-white shadow-sm flex flex-col">
                  <div className="bg-slate-50 px-4 py-4 border-b border-slate-300 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <h3 className="font-semibold text-slate-800 text-sm">
                      Bước 2: Kết quả xem trước ({students.length} học sinh)
                    </h3>
                    <button 
                      onClick={exportToStandardTemplateExcel}
                      className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-md text-xs font-medium flex items-center gap-2 transition-colors shadow-md"
                    >
                      <FileDown className="w-4 h-4" />
                      Xuất File Excel Kết Quả
                    </button>
                  </div>
                  
                  {/* BẢNG HIỂN THỊ */}
                  <div className="overflow-x-auto max-h-[500px]">
                    <table className="w-max min-w-full text-[11px] text-left text-slate-700 border-collapse">
                      <thead className="bg-slate-100 sticky top-0 z-10 shadow-sm text-center font-bold">
                        <tr>
                          <th rowSpan={2} className="border border-slate-300 px-2 py-2 w-10 bg-slate-200">STT</th>
                          <th rowSpan={2} className="border border-slate-300 px-2 py-2 w-14 bg-slate-200">Sửa</th>
                          <th rowSpan={2} className="border border-slate-300 px-3 py-2 w-40 bg-slate-200">Họ và tên</th>
                          
                          <th colSpan={4} className="border border-slate-300 px-2 py-2 bg-blue-100">Năng lực chung</th>
                          <th colSpan={gradeBlock === 'k12' ? 6 : 8} className="border border-slate-300 px-2 py-2 bg-green-100">Năng lực đặc thù</th>
                          <th colSpan={6} className="border border-slate-300 px-2 py-2 bg-amber-100">Phẩm chất</th>
                        </tr>
                        <tr className="text-[10px]">
                          <th className="border border-slate-300 px-2 py-1 bg-blue-50 w-48">Nhận xét gộp</th>
                          <th className="border border-slate-300 px-2 py-1 bg-blue-50 w-32">Tự chủ</th>
                          <th className="border border-slate-300 px-2 py-1 bg-blue-50 w-32">Giao tiếp</th>
                          <th className="border border-slate-300 px-2 py-1 bg-blue-50 w-32">Sáng tạo</th>
                          
                          <th className="border border-slate-300 px-2 py-1 bg-green-50 w-48">Nhận xét gộp</th>
                          <th className="border border-slate-300 px-2 py-1 bg-green-50 w-32">Ngôn ngữ</th>
                          <th className="border border-slate-300 px-2 py-1 bg-green-50 w-32">Tính toán</th>
                          <th className="border border-slate-300 px-2 py-1 bg-green-50 w-32">Khoa học</th>
                          <th className="border border-slate-300 px-2 py-1 bg-green-50 w-32">Thẩm mĩ</th>
                          <th className="border border-slate-300 px-2 py-1 bg-green-50 w-32">Thể chất</th>
                          {gradeBlock === 'k345' && <th className="border border-slate-300 px-2 py-1 bg-green-50 w-32">Công nghệ</th>}
                          {gradeBlock === 'k345' && <th className="border border-slate-300 px-2 py-1 bg-green-50 w-32">Tin học</th>}
                          
                          <th className="border border-slate-300 px-2 py-1 bg-amber-50 w-48">Nhận xét gộp</th>
                          <th className="border border-slate-300 px-2 py-1 bg-amber-50 w-32">Yêu nước</th>
                          <th className="border border-slate-300 px-2 py-1 bg-amber-50 w-32">Nhân ái</th>
                          <th className="border border-slate-300 px-2 py-1 bg-amber-50 w-32">Chăm chỉ</th>
                          <th className="border border-slate-300 px-2 py-1 bg-amber-50 w-32">Trung thực</th>
                          <th className="border border-slate-300 px-2 py-1 bg-amber-50 w-32">Trách nhiệm</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((std, index) => (
                          <tr key={std.id} className="hover:bg-slate-50 transition-colors">
                            <td className="border border-slate-200 px-2 py-2 text-center bg-white">{index + 1}</td>
                            <td className="border border-slate-200 px-1 py-1 text-center bg-white">
                              <button onClick={() => openEditModal(std)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded">
                                <Pencil className="w-4 h-4" />
                              </button>
                            </td>
                            <td className="border border-slate-200 px-3 py-2 font-medium bg-white whitespace-nowrap">{std.name}</td>
                            
                            {/* Cột Chung */}
                            <td className="border border-slate-200 px-2 py-1 bg-blue-50/10 italic text-[10px]">{std.comments.chung}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Tự chủ và tự học"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Giao tiếp và hợp tác"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Giải quyết vấn đề"]}</td>
                            
                            {/* Cột Đặc thù */}
                            <td className="border border-slate-200 px-2 py-1 bg-green-50/10 italic text-[10px]">{std.comments.dacThu}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Ngôn ngữ"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Tính toán"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Khoa học"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Thẩm mĩ"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Thể chất"]}</td>
                            {gradeBlock === 'k345' && <td className="border border-slate-200 px-2 py-1">{std.individualComments["Công nghệ"]}</td>}
                            {gradeBlock === 'k345' && <td className="border border-slate-200 px-2 py-1">{std.individualComments["Tin học"]}</td>}
                            
                            {/* Cột Phẩm chất */}
                            <td className="border border-slate-200 px-2 py-1 bg-amber-50/10 italic text-[10px]">{std.comments.phamChat}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Yêu nước"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Nhân ái"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Chăm chỉ"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Trung thực"]}</td>
                            <td className="border border-slate-200 px-2 py-1">{std.individualComments["Trách nhiệm"]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-4 flex flex-col flex-grow">
              <div className="flex items-start gap-3 bg-yellow-50 text-yellow-800 p-4 rounded-lg text-sm border border-yellow-200">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-base mb-1">Cấu hình ngân hàng câu hỏi</p>
                  <p>Mỗi tiêu chí nên có nhiều mẫu câu. Phần mềm sẽ chọn ngẫu nhiên để đảm bảo tính cá nhân hóa.</p>
                </div>
              </div>
              
              <textarea
                value={commentBankText}
                onChange={(e) => setCommentBankText(e.target.value)}
                className="w-full flex-grow p-4 border border-slate-300 rounded-lg font-mono text-xs focus:ring-2 focus:ring-indigo-500 min-h-[400px]"
                spellCheck="false"
              />
            </div>
          )}

        </div>
      </div>

      {/* MODAL EDIT */}
      {editingStudent && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-indigo-600 text-white">
              <h3 className="font-bold">Sửa nhận xét: {editingStudent.name}</h3>
              <button onClick={closeEditModal} className="text-white hover:opacity-75"><X /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6 bg-slate-50 flex-grow">
              
              {/* Group Gộp */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-3 rounded border border-blue-200">
                  <span className="block text-[10px] font-bold text-blue-800 mb-2">NHẬN XÉT NĂNG LỰC CHUNG</span>
                  <textarea value={editingStudent.comments.chung} onChange={(e) => handleEditGroupedComment('chung', e.target.value)} className="w-full text-xs p-2 border rounded h-20" />
                </div>
                <div className="bg-green-50 p-3 rounded border border-green-200">
                  <span className="block text-[10px] font-bold text-green-800 mb-2">NHẬN XÉT NĂNG LỰC ĐẶC THÙ</span>
                  <textarea value={editingStudent.comments.dacThu} onChange={(e) => handleEditGroupedComment('dacThu', e.target.value)} className="w-full text-xs p-2 border rounded h-20" />
                </div>
                <div className="bg-amber-50 p-3 rounded border border-amber-200">
                  <span className="block text-[10px] font-bold text-amber-800 mb-2">NHẬN XÉT PHẨM CHẤT</span>
                  <textarea value={editingStudent.comments.phamChat} onChange={(e) => handleEditGroupedComment('phamChat', e.target.value)} className="w-full text-xs p-2 border rounded h-20" />
                </div>
              </div>

              <div className="flex justify-start">
                <button onClick={regenerateGroupedForEditingStudent} className="text-xs text-indigo-600 font-medium underline">Đồng bộ lại từ các tiêu chí riêng lẻ</button>
              </div>

              {/* Individual */}
              <div className="space-y-4">
                <span className="block font-bold text-sm border-b pb-1">Chi tiết từng tiêu chí</span>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {Object.keys(editingStudent.individualComments).map(crit => (
                     <div key={crit} className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-500 uppercase">{crit}</span>
                        <textarea 
                          value={editingStudent.individualComments[crit]} 
                          onChange={(e) => handleEditIndividualComment(crit, e.target.value)}
                          className="w-full text-[10px] p-2 border rounded h-14"
                        />
                     </div>
                  ))}
                </div>
              </div>

            </div>
            <div className="px-6 py-4 border-t bg-white flex justify-end gap-3">
              <button onClick={closeEditModal} className="px-4 py-2 text-sm text-slate-500">Hủy</button>
              <button onClick={saveEditedStudent} className="px-6 py-2 bg-indigo-600 text-white rounded font-medium flex items-center gap-2">
                <Save className="w-4 h-4" /> Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
