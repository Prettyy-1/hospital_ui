<template>
  <div class="app-container">
    <el-card>
    <el-form
      :model="queryParams"
      ref="queryForm"
      size="small"
      :inline="true"
      v-show="showSearch"
      label-width="68px"
    >
   
      <el-form-item label="医生姓名" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入医生姓名"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="挂号时间" prop="registerDate">
        <el-date-picker
          clearable
          v-model="queryParams.registerDate"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择挂号时间"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="科室名称" prop="depName">
        <el-input
          v-model="queryParams.depName"
          placeholder="请输入科室名称"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          icon="el-icon-search"
          size="mini"
          @click="handleQuery"
          >搜索</el-button
        >
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery"
          >重置</el-button
        >
      </el-form-item>
    </el-form>
</el-card><br>
<el-card>
  <el-row>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['reghos-serv:register:add']"
          >新增</el-button
        >
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['reghos-serv:register:export']"
          >导出</el-button
        >
      </el-col>
      <right-toolbar
        :showSearch.sync="showSearch"
        @queryTable="getList"
      ></right-toolbar>
    </el-row>

    <el-table
      v-loading="loading"
      :data="registerList"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column
        label="挂号id"
        align="center"
        prop="registerId"
        v-if="true"
      />
      <el-table-column label="用户id" align="center" prop="patientId" />
      <el-table-column label="医生姓名" align="center" prop="userName" />
      <el-table-column
        label="挂号时间"
        align="center"
        prop="registerDate"
        width="180"
      >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.registerDate, "{y}-{m}-{d}") }}</span>
        </template>
      </el-table-column>
     
      <el-table-column label="科室名称" align="center" prop="depName" />
      <el-table-column label="挂号价格" align="center" prop="registerPrice" />
      <el-table-column label="挂号状态" align="center" prop="registerState" width="140">
        <template slot-scope="scope">
           <el-tag  type="success"   v-if="scope.row.registerState==1" aria-label="已结束">已结束</el-tag>
          <el-tag  type="primary"    v-if="scope.row.registerState==0" aria-label="进行中">进行中</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" />
      <el-table-column
        label="操作" width="210"
        align="center"
        class-name="small-padding fixed-width"
      >
        <template slot-scope="scope">
          <el-button
            size="small"
            type="warning"
            plain
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['reghos-serv:register:edit']"
            >修改</el-button
          >
          <el-button
            size="small"
            type="danger"
            plain
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['reghos-serv:register:remove']"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
   <el-col :span="16">
    <pagination
      v-show="total > 0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />
    </el-col>
  </el-row>
  
</el-card>

    <!-- 添加或修改挂号对话框 -->
    <el-dialog :title="title" :visible.sync="open" width="500px" append-to-body>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户id" prop="patientId">
          <el-input v-model="form.patientId" placeholder="请输入用户id" />
        </el-form-item>
        <el-form-item label="挂号时间" prop="registerDate">
          <el-date-picker
            clearable
            v-model="form.registerDate"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="请选择挂号时间"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="科室名称" prop="depName">
           <el-select v-model="form.depName" placeholder="选择科室" clearable>
          <el-option
            v-for="dep in depList"
            :key="dep.deptId"
            :label="dep.deptName"
            :value="dep.deptName"
          />
        </el-select>
        </el-form-item>
         <el-form-item label="医生姓名" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入医生姓名" />
        </el-form-item>
        <el-form-item label="挂号价格" prop="registerPrice">
          <el-input v-model="form.registerPrice" placeholder="请输入挂号价格" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            placeholder="请输入内容"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="submitForm"
          >确 定</el-button
        >
        <el-button @click="cancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {
  listRegister,
  getRegister,
  delRegister,
  addRegister,
  updateRegister,
} from "@/api/reghos-serv/register";
import{ listDept } from "@/api/system/dept"

export default {
  name: "Register",
  data() {
    return {
      //下拉按钮科室
      depList:{},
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
      // 挂号表格数据
      registerList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        userId: undefined,
        userName: undefined,
        registerDate: undefined,
        depName: undefined,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        remark: [{ required: true, message: "备注不能为空", trigger: "blur" }],
      },
    };
  },
  created() {
    this.getList();
    this.getDaptList();
  },
  methods: {
    /**下拉框科室名称 */
    getDaptList(){
      this.loading = true;
      listDept().then((res) => {
        this.depList = res.data;  
      });
    },
    /** 查询挂号列表 */
    getList() {
      this.loading = true;
      listRegister(this.queryParams).then((response) => {
        this.registerList = response.rows;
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
        registerId: undefined,
        patientId: undefined,
        userId: undefined,
        userName: undefined,
        registerDate: undefined,
        depId: undefined,
        depName: undefined,
        registerPrice: undefined,
        registerState: undefined,
        createBy: undefined,
        createTime: undefined,
        updateBy: undefined,
        updateTime: undefined,
        remark: undefined,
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
      this.ids = selection.map((item) => item.registerId);
      this.single = selection.length !== 1;
      this.multiple = !selection.length;
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加挂号";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.loading = true;
      this.reset();
      const registerId = row.registerId || this.ids;
      getRegister(registerId).then((response) => {
        this.loading = false;
        this.form = response.data;
        this.open = true;
        this.title = "修改挂号";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate((valid) => {
        if (valid) {
          this.buttonLoading = true;
          if (this.form.registerId != null) {
            updateRegister(this.form)
              .then((response) => {
                this.$modal.msgSuccess("修改成功");
                this.open = false;
                this.getList();
              })
              .finally(() => {
                this.buttonLoading = false;
              });
          } else {
            addRegister(this.form)
              .then((response) => {
                this.$modal.msgSuccess("新增成功");
                this.open = false;
                this.getList();
              })
              .finally(() => {
                this.buttonLoading = false;
              });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const registerIds = row.registerId || this.ids;
      this.$modal
        .confirm('是否确认删除挂号编号为"' + registerIds + '"的数据项？')
        .then(() => {
          this.loading = true;
          return delRegister(registerIds);
        })
        .then(() => {
          this.loading = false;
          this.getList();
          this.$modal.msgSuccess("删除成功");
        })
        .finally(() => {
          this.loading = false;
        });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download(
        "reghos-serv/register/export",
        {
          ...this.queryParams,
        },
        `register_${new Date().getTime()}.xlsx`
      );
    },
  },
};
</script>
