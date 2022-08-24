<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="病人姓名" prop="patientName">
        <el-input
          v-model="queryParams.patientName"
          placeholder="请输入病人姓名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="科室名称" prop="depName">
        <el-input
          v-model="queryParams.depName"
          placeholder="请输入科室名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="日期;" prop="prescriptionDate">
        <el-date-picker clearable
          v-model="queryParams.prescriptionDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择日期;">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="医生姓名" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入医生姓名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['customer-serv:prescription:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['customer-serv:prescription:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['customer-serv:prescription:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['customer-serv:prescription:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="prescriptionList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="处方id;" align="center" prop="prescriptionId" v-if="true"/>
      <el-table-column label="病人id;" align="center" prop="patientId" />
      <el-table-column label="病人姓名" align="center" prop="patientName" />
      <el-table-column label="挂号id" align="center" prop="registerId" />
      <el-table-column label="病历id;" align="center" prop="recordId" />
      <el-table-column label="科室id;" align="center" prop="depId" />
      <el-table-column label="科室名称" align="center" prop="depName" />
      <el-table-column label="日期;" align="center" prop="prescriptionDate" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.prescriptionDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="医生id;" align="center" prop="userId" />
      <el-table-column label="医生姓名" align="center" prop="userName" />
      <el-table-column label="药品及用量;" align="center" prop="rpMedicine" />
      <el-table-column label="检查项目" align="center" prop="rpInspect" />
      <el-table-column label="临床诊断;" align="center" prop="diagnosis" />
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['customer-serv:prescription:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['customer-serv:prescription:remove']"
          >删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改处方对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="病人id;" prop="patientId">
          <el-input v-model="form.patientId" placeholder="请输入病人id;" />
        </el-form-item>
        <el-form-item label="病人姓名" prop="patientName">
          <el-input v-model="form.patientName" placeholder="请输入病人姓名" />
        </el-form-item>
        <el-form-item label="挂号id" prop="registerId">
          <el-input v-model="form.registerId" placeholder="请输入挂号id" />
        </el-form-item>
        <el-form-item label="病历id;" prop="recordId">
          <el-input v-model="form.recordId" placeholder="请输入病历id;" />
        </el-form-item>
        <el-form-item label="科室id;" prop="depId">
          <el-input v-model="form.depId" placeholder="请输入科室id;" />
        </el-form-item>
        <el-form-item label="科室名称" prop="depName">
          <el-input v-model="form.depName" placeholder="请输入科室名称" />
        </el-form-item>
        <el-form-item label="日期;" prop="prescriptionDate">
          <el-date-picker clearable
            v-model="form.prescriptionDate"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="请选择日期;">
          </el-date-picker>
        </el-form-item>
        <el-form-item label="医生id;" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入医生id;" />
        </el-form-item>
        <el-form-item label="医生姓名" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入医生姓名" />
        </el-form-item>
        <el-form-item label="药品及用量;" prop="rpMedicine">
          <el-input v-model="form.rpMedicine" placeholder="请输入药品及用量;" />
        </el-form-item>
        <el-form-item label="检查项目" prop="rpInspect">
          <el-input v-model="form.rpInspect" placeholder="请输入检查项目" />
        </el-form-item>
        <el-form-item label="临床诊断;" prop="diagnosis">
          <el-input v-model="form.diagnosis" placeholder="请输入临床诊断;" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listPrescription, getPrescription, delPrescription, addPrescription, updatePrescription } from "@/api/customer-serv/prescription";

export default {
  name: "Prescription",
  data() {
    return {
      // 按钮loading
      buttonLoading: false,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 处方表格数据
      prescriptionList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        patientName: undefined,
        depName: undefined,
        prescriptionDate: undefined,
        userName: undefined,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询处方列表 */
    getList() {
      this.loading = true;
      listPrescription(this.queryParams).then(response => {
        this.prescriptionList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        prescriptionId: undefined,
        patientId: undefined,
        patientName: undefined,
        registerId: undefined,
        recordId: undefined,
        depId: undefined,
        depName: undefined,
        prescriptionDate: undefined,
        userId: undefined,
        userName: undefined,
        rpMedicine: undefined,
        rpInspect: undefined,
        diagnosis: undefined,
        createBy: undefined,
        createTime: undefined,
        updateBy: undefined,
        updateTime: undefined,
        remark: undefined
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.prescriptionId)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加处方";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true;
      this.reset();
      const prescriptionId = row.prescriptionId || this.ids
      getPrescription(prescriptionId).then(response => {
        this.loading = false;
        this.form = response.data;
        this.open = true;
        this.title = "修改处方";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.buttonLoading = true;
          if (this.form.prescriptionId != null) {
            updatePrescription(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          } else {
            addPrescription(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const prescriptionIds = row.prescriptionId || this.ids;
      this.$modal.confirm('是否确认删除处方编号为"' + prescriptionIds + '"的数据项？').then(() => {
        this.loading = true;
        return delPrescription(prescriptionIds);
      }).then(() => {
        this.loading = false;
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).finally(() => {
        this.loading = false;
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('customer-serv/prescription/export', {
        ...this.queryParams
      }, `prescription_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
