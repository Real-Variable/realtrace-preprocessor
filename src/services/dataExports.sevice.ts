// import xlsx from 'xlsx';
// import JSZip from 'jszip';
// import { saveAs } from 'file-saver';

// class DataExportsService {
//     constructor() { }


//     async createExcel(data: any, fileName: string): Promise<any> {
//         try {

//             const ws = xlsx.utils.json_to_sheet(data);
//             const wb = xlsx.utils.book_new()
//             xlsx.utils.book_append_sheet(wb, ws, 'Shipments');
//             // xlsx.writeFile(wb, 'path');
//             const excelBlob = xlsx.write(wb, { bookType: 'xlsx', type: 'blob', mimeType: 'application/octet-stream' });
//             saveAs(excelBlob, 'path' + fileName);

//         } catch (err) {
//             return err;
//         }

//     }

//     async createZipFile(filePaths: string[]): Promise<any> {
//         try {
//             const zip = new JSZip();
//             filePaths.forEach((filePath, index) => {
//                 const fileName = `shipment_excel_${index + 1}.xlsx`;
//                 const content = xlsx.readFile(filePath, { type: 'file' });
//                 zip.file(fileName, xlsx.write(content, { bookType: 'xlsx', type: 'array' }));
//             })

//             const zipFileName = `shipment_data.zip`;
//             await zip.generateAsync({type:'blob'}).then((content)=>{
//                 saveAs(content, 'path'+zipFileName);
//             })

//         } catch (err) {
//             return err;
//         }
//     }

//     async exportDataToExcel(): Promise<void> {
//         try {
//           const shipments = []
//           const chunkSize = 1000;
      
//           for (let i = 0; i < shipments.length; i += chunkSize) {
//             const chunk = shipments.slice(i, i + chunkSize);
//             const fileName = `excel_chunk_${Math.ceil((i + 1) / chunkSize)}.xlsx`;
//             await this.createExcel(chunk, fileName);
//           }
      
//           const filePaths = Array.from({ length: Math.ceil(shipments.length / chunkSize) }, (_, index) =>
//             'path' + `excel_chunk_${index + 1}.xlsx`
//           );
      
//           if (filePaths.length > 1) {
//             await this.createZipFile(filePaths);
//           }
//         } catch (error) {
//           console.error('Error exporting data to Excel:', error);
//         }
//       }



// }

// export default DataExportsService;