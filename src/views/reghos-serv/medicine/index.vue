<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="药品名" prop="medicineName">
        <el-input
          v-model="queryParams.medicineName"
          placeholder="请输入药品名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="药品价格" prop="medicinePrice">
        <el-input
          v-model="queryParams.medicinePrice"
          placeholder="请输入药品价格"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="软删除 0删除/1默认" prop="softDel">
        <el-input
          v-model="queryParams.softDel"
          placeholder="请输入软删除 0删除/1默认"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="1处方/0非处方" prop="recipel">
        <el-select v-model="queryParams.recipel" placeholder="请选择1处方/0非处方" clearable>
          <el-option
            v-for="dict in dict.type.chufang_feichufang"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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
          v-hasPermi="['reghos-serv:medicine:add']"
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
          v-hasPermi="['reghos-serv:medicine:edit']"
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
          v-hasPermi="['reghos-serv:medicine:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['reghos-serv:medicine:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="medicineList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="药品id" align="center" prop="medicineId" v-if="true"/>
      <el-table-column label="药品名" align="center" prop="medicineName" />
      <el-table-column label="药品价格" align="center" prop="medicinePrice" />
      <el-table-column label="药品库存" align="center" prop="medicineStock" />
      <el-table-column label="药品注意事项" align="center" prop="medicineDetails" />
      <el-table-column label="软删除 0删除/1默认" align="center" prop="softDel" />
      <el-table-column label="1处方/0非处方" align="center" prop="recipel">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.chufang_feichufang" :value="scope.row.recipel"/>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['reghos-serv:medicine:edit']"
          >修改</el-button>
          <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['reghos-serv:medicine:remove']"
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

    <!-- 添加或修改药品对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="药品名" prop="medicineName">
          <el-input v-model="form.medicineName" placeholder="请输入药品名" />
        </el-form-item>
        <el-form-item label="药品价格" prop="medicinePrice">
          <el-input v-model="form.medicinePrice" placeholder="请输入药品价格" />
        </el-form-item>
        <el-form-item label="药品库存" prop="medicineStock">
          <el-input v-model="form.medicineStock" placeholder="请输入药品库存" />
        </el-form-item>
        <el-form-item label="药品注意事项" prop="medicineDetails">
          <el-input v-model="form.medicineDetails" placeholder="请输入药品注意事项" />
        </el-form-item>
        <el-form-item label="软删除 0删除/1默认" prop="softDel">
          <el-input v-model="form.softDel" placeholder="请输入软删除 0删除/1默认" />
        </el-form-item>
        <el-form-item label="1处方/0非处方" prop="recipel">
          <el-select v-model="form.recipel" placeholder="请选择1处方/0非处方">
            <el-option
              v-for="dict in dict.type.chufang_feichufang"
              :key="dict.value"
              :label="dict.label"
:value="parseInt(dict.value)"
            ></el-option>
          </el-select>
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
import { listMedicine, getMedicine, delMedicine, addMedicine, updateMedicine } from "@/api/reghos-serv/medicine";

export default {
  name: "Medicine",
  dicts: ['chufang_feichufang'],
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
      // 药品表格数据
      medicineList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        medicineName: undefined,
        medicinePrice: undefined,
        softDel: undefined,
        recipel: undefined
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        medicineId: [
          { required: true, message: "药品id不能为空", trigger: "blur" }
        ],
        medicineName: [
          { required: true, message: "药品名不能为空", trigger: "blur" }
        ],
        medicinePrice: [
          { required: true, message: "药品价格不能为空", trigger: "blur" }
        ],
        medicineStock: [
          { required: true, message: "药品库存不能为空", trigger: "blur" }
        ],
        medicineDetails: [
          { required: true, message: "药品注意事项不能为空", trigger: "blur" }
        ],
        softDel: [
          { required: true, message: "软删除 0删除/1默认不能为空", trigger: "blur" }
        ],
        recipel: [
          { required: true, message: "1处方/0非处方不能为空", trigger: "change" }
        ]
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询药品列表 */
    getList() {
      this.loading = true;
      listMedicine(this.queryParams).then(response => {
        this.medicineList = response.rows;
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
        medicineId: undefined,
        medicineName: undefined,
        medicinePrice: undefined,
        medicineStock: undefined,
        medicineDetails: undefined,
        softDel: undefined,
        recipel: undefined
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
      this.ids = selection.map(item => item.medicineId)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加药品";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true;
      this.reset();
      const medicineId = row.medicineId || this.ids
      getMedicine(medicineId).then(response => {
        this.loading = false;
        this.form = response.data;
        this.open = true;
        this.title = "修改药品";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          this.buttonLoading = true;
          if (this.form.medicineId != null) {
            updateMedicine(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            }).finally(() => {
              this.buttonLoading = false;
            });
          } else {
            addMedicine(this.form).then(response => {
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
      const medicineIds = row.medicineId || this.ids;
      this.$modal.confirm('是否确认删除药品编号为"' + medicineIds + '"的数据项？').then(() => {
        this.loading = true;
        return delMedicine(medicineIds);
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
      this.download('reghos-serv/medicine/export', {
        ...this.queryParams
      }, `medicine_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
